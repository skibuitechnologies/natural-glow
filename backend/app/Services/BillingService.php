<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\BusinessSetting;
use App\Models\Combo;
use App\Models\Coupon;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\InvoiceAdjustment;
use App\Models\InvoiceItem;
use App\Models\InvoicePayment;
use App\Models\Service;
use App\Models\ServiceVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

/**
 * Authoritative server-side POS billing engine.
 * All calculations execute in integer paise (INR * 100) to avoid float rounding bugs.
 */
class BillingService
{
    public function createInvoice(array $payload, ?int $adminUserId = null): Invoice
    {
        // Idempotency guard against double-clicking checkout
        if (!empty($payload['idempotency_key'])) {
            $existing = Invoice::with(['items', 'payments', 'customer'])
                ->where('idempotency_key', $payload['idempotency_key'])
                ->first();
            if ($existing) {
                return $existing;
            }
        }

        return DB::transaction(function () use ($payload, $adminUserId) {
            $now = now('Asia/Kolkata');
            $rawItems = $payload['items'] ?? [];
            if (empty($rawItems)) {
                throw ValidationException::withMessages(['items' => 'At least one service or combo is required.']);
            }

            $preparedLines = [];
            $subtotalPaise = 0;

            foreach ($rawItems as $line) {
                $qty = max(1, (int) ($line['quantity'] ?? 1));
                $itemType = $line['item_type'] ?? 'service';

                if ($itemType === 'combo') {
                    $combo = Combo::with(['items.service', 'items.variant'])
                        ->where('is_active', true)
                        ->findOrFail($line['combo_id']);

                    $unitPaise = $this->toPaise($combo->selling_price);
                    $lineTotalPaise = $unitPaise * $qty;
                    $subtotalPaise += $lineTotalPaise;

                    $contents = $combo->items->map(fn ($ci) => [
                        'service_name' => $ci->service?->name,
                        'variant_name' => $ci->variant?->name,
                        'quantity' => $ci->quantity,
                        'snapshot_price' => (float) $ci->snapshot_price,
                    ])->values()->all();

                    $preparedLines[] = [
                        'item_type' => 'combo',
                        'service_id' => null,
                        'service_variant_id' => null,
                        'combo_id' => $combo->id,
                        'name_snapshot' => $combo->name,
                        'variant_snapshot' => null,
                        'category_snapshot' => 'Combo Package',
                        'combo_contents_snapshot' => $contents,
                        'quantity' => $qty,
                        'unit_price_paise' => $unitPaise,
                        'discount_paise' => 0,
                        'line_total_paise' => $lineTotalPaise,
                    ];
                } else {
                    $service = Service::with('category')->findOrFail($line['service_id']);
                    $variant = null;

                    if (!empty($line['service_variant_id'])) {
                        $variant = ServiceVariant::where('service_id', $service->id)
                            ->findOrFail($line['service_variant_id']);
                        if (!$variant->price_verified || $variant->price === null) {
                            throw ValidationException::withMessages([
                                'items' => "Price not verified for {$service->name} ({$variant->name}). Please verify before billing.",
                            ]);
                        }
                        $unitPaise = $this->toPaise($variant->price);
                    } else {
                        if (!$service->price_verified || $service->base_price === null) {
                            throw ValidationException::withMessages([
                                'items' => "Price not verified for {$service->name}. Please verify before billing.",
                            ]);
                        }
                        $unitPaise = $this->toPaise($service->base_price);
                    }

                    $lineTotalPaise = $unitPaise * $qty;
                    $subtotalPaise += $lineTotalPaise;

                    $preparedLines[] = [
                        'item_type' => 'service',
                        'service_id' => $service->id,
                        'service_variant_id' => $variant?->id,
                        'combo_id' => null,
                        'name_snapshot' => $service->name,
                        'variant_snapshot' => $variant?->name,
                        'category_snapshot' => $service->category?->name,
                        'combo_contents_snapshot' => null,
                        'quantity' => $qty,
                        'unit_price_paise' => $unitPaise,
                        'discount_paise' => 0,
                        'line_total_paise' => $lineTotalPaise,
                    ];
                }
            }

            // Manual discount validation
            $manualDiscountPaise = 0;
            $manualType = $payload['manual_discount_type'] ?? null;
            $manualVal = (float) ($payload['manual_discount_value'] ?? 0);
            if ($manualVal > 0 && $manualType) {
                $manualDiscountPaise = $manualType === 'percentage'
                    ? (int) round($subtotalPaise * min(100, $manualVal) / 100)
                    : $this->toPaise($manualVal);
                $manualDiscountPaise = min($manualDiscountPaise, $subtotalPaise);
            }

            // Coupon validation (prevent stacking unless explicitly desired)
            $coupon = null;
            $couponDiscountPaise = 0;
            if (!empty($payload['coupon_code'])) {
                $code = strtoupper(trim($payload['coupon_code']));
                $coupon = Coupon::where('code', $code)->lockForUpdate()->first();
                if (!$coupon || !$coupon->isCurrentlyValid($subtotalPaise / 100)) {
                    throw ValidationException::withMessages(['coupon_code' => 'Coupon is invalid, expired, or minimum bill not met.']);
                }
                if ($coupon->discount_type === 'percentage') {
                    $couponDiscountPaise = (int) round($subtotalPaise * ((float) $coupon->value) / 100);
                } else {
                    $couponDiscountPaise = $this->toPaise($coupon->value);
                }
                if ($coupon->max_discount_amount !== null) {
                    $couponDiscountPaise = min($couponDiscountPaise, $this->toPaise($coupon->max_discount_amount));
                }
                $remainingPaise = max(0, $subtotalPaise - $manualDiscountPaise);
                $couponDiscountPaise = min($couponDiscountPaise, $remainingPaise);
            }

            $discountTotalPaise = min($subtotalPaise, $manualDiscountPaise + $couponDiscountPaise);
            $taxablePaise = max(0, $subtotalPaise - $discountTotalPaise);

            // Tax settings
            $taxEnabled = BusinessSetting::getValue('tax_enabled', '0') === '1';
            $taxMode = BusinessSetting::getValue('tax_mode', 'exclusive');
            $taxRate = (float) BusinessSetting::getValue('tax_percent', '0');
            $taxPaise = 0;
            $grandTotalPaise = $taxablePaise;

            if ($taxEnabled && $taxRate > 0) {
                if ($taxMode === 'inclusive') {
                    $taxPaise = (int) round($taxablePaise - ($taxablePaise / (1 + $taxRate / 100)));
                    $grandTotalPaise = $taxablePaise;
                } else {
                    $taxPaise = (int) round($taxablePaise * $taxRate / 100);
                    $grandTotalPaise = $taxablePaise + $taxPaise;
                }
            }

            // Customer record (optional)
            $customer = null;
            $customerName = !empty($payload['customer_name']) ? trim($payload['customer_name']) : null;
            $customerPhone = !empty($payload['customer_phone']) ? preg_replace('/\D+/', '', $payload['customer_phone']) : null;
            if (!empty($payload['customer_id'])) {
                $customer = Customer::find($payload['customer_id']);
            } elseif ($customerPhone) {
                $customer = Customer::firstOrCreate(
                    ['phone' => $customerPhone],
                    ['name' => $customerName]
                );
                if ($customerName && !$customer->name) {
                    $customer->update(['name' => $customerName]);
                }
            }

            $amountReceivedPaise = isset($payload['amount_received'])
                ? $this->toPaise($payload['amount_received'])
                : $grandTotalPaise;
            $changePaise = max(0, $amountReceivedPaise - $grandTotalPaise);

            // Safe unique sequential invoice number
            $prefix = BusinessSetting::getValue('invoice_prefix', 'NG') ?: 'NG';
            $invoiceNumber = $this->generateNextInvoiceNumber($prefix, (int) $now->format('Y'));

            $businessSnapshot = [
                'business_name' => BusinessSetting::getValue('business_name', 'Nature Glow Family Salon'),
                'legal_name' => BusinessSetting::getValue('legal_name', 'Nature Glow Family Salon'),
                'phone_primary' => BusinessSetting::getValue('phone_primary', '+91 79044 17284'),
                'phone_secondary' => BusinessSetting::getValue('phone_secondary', '+91 94877 14638'),
                'address' => BusinessSetting::getValue('address', 'Villupuram, Tamil Nadu, India'),
                'gstin' => $taxEnabled ? BusinessSetting::getValue('gstin', '') : '',
                'logo_url' => BusinessSetting::getValue('logo_url', ''),
                'footer_message' => BusinessSetting::getValue('invoice_footer_message', 'Thank you for visiting Nature Glow Family Salon!'),
            ];

            $invoice = Invoice::create([
                'invoice_number' => $invoiceNumber,
                'idempotency_key' => $payload['idempotency_key'] ?? null,
                'customer_id' => $customer?->id,
                'customer_name_snapshot' => $customerName ?? $customer?->name,
                'customer_phone_snapshot' => $customerPhone ?? $customer?->phone,
                'business_snapshot' => $businessSnapshot,
                'status' => 'completed',
                'currency' => 'INR',
                'subtotal' => $this->fromPaise($subtotalPaise),
                'discount_total' => $this->fromPaise($discountTotalPaise),
                'manual_discount_amount' => $this->fromPaise($manualDiscountPaise),
                'coupon_id' => $coupon?->id,
                'coupon_code_snapshot' => $coupon?->code,
                'coupon_discount_amount' => $this->fromPaise($couponDiscountPaise),
                'tax_enabled' => $taxEnabled,
                'tax_mode' => $taxMode,
                'tax_rate' => $taxEnabled ? $taxRate : 0,
                'tax_amount' => $this->fromPaise($taxPaise),
                'grand_total' => $this->fromPaise($grandTotalPaise),
                'amount_received' => $this->fromPaise($amountReceivedPaise),
                'change_returned' => $this->fromPaise($changePaise),
                'payment_method' => $payload['payment_method'] ?? 'cash',
                'notes' => $payload['notes'] ?? null,
                'created_by' => $adminUserId,
                'billed_at' => $now,
            ]);

            foreach ($preparedLines as $line) {
                InvoiceItem::create([
                    'invoice_id' => $invoice->id,
                    'item_type' => $line['item_type'],
                    'service_id' => $line['service_id'],
                    'service_variant_id' => $line['service_variant_id'],
                    'combo_id' => $line['combo_id'],
                    'name_snapshot' => $line['name_snapshot'],
                    'variant_snapshot' => $line['variant_snapshot'],
                    'category_snapshot' => $line['category_snapshot'],
                    'combo_contents_snapshot' => $line['combo_contents_snapshot'],
                    'quantity' => $line['quantity'],
                    'unit_price' => $this->fromPaise($line['unit_price_paise']),
                    'discount_amount' => $this->fromPaise($line['discount_paise']),
                    'line_total' => $this->fromPaise($line['line_total_paise']),
                ]);
            }

            // Record payments (single or mixed)
            if (!empty($payload['payments']) && is_array($payload['payments'])) {
                foreach ($payload['payments'] as $pm) {
                    InvoicePayment::create([
                        'invoice_id' => $invoice->id,
                        'method' => $pm['method'],
                        'amount' => $this->fromPaise($this->toPaise($pm['amount'])),
                        'reference' => $pm['reference'] ?? null,
                        'paid_at' => $now,
                    ]);
                }
            } else {
                InvoicePayment::create([
                    'invoice_id' => $invoice->id,
                    'method' => $payload['payment_method'] ?? 'cash',
                    'amount' => $this->fromPaise($grandTotalPaise),
                    'paid_at' => $now,
                ]);
            }

            if ($coupon) {
                $coupon->increment('used_count');
                DB::table('coupon_redemptions')->insert([
                    'coupon_id' => $coupon->id,
                    'invoice_id' => $invoice->id,
                    'customer_id' => $customer?->id,
                    'discount_applied' => $this->fromPaise($couponDiscountPaise),
                    'redeemed_at' => $now,
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            if ($customer) {
                $customer->increment('visit_count');
                $customer->update([
                    'total_spent' => DB::raw('total_spent + ' . ($grandTotalPaise / 100)),
                    'last_visit_at' => $now,
                ]);
            }

            AuditLog::record('invoice.created', Invoice::class, $invoice->id, null, [
                'invoice_number' => $invoice->invoice_number,
                'grand_total' => $invoice->grand_total,
            ]);

            return $invoice->load(['items', 'payments', 'customer']);
        });
    }

    public function voidInvoice(Invoice $invoice, string $reason, ?int $adminUserId = null): Invoice
    {
        return DB::transaction(function () use ($invoice, $reason, $adminUserId) {
            $oldStatus = $invoice->status;
            $invoice->update([
                'status' => 'voided',
                'void_reason' => $reason,
                'voided_at' => now('Asia/Kolkata'),
            ]);

            InvoiceAdjustment::create([
                'invoice_id' => $invoice->id,
                'type' => 'void',
                'amount' => $invoice->grand_total,
                'reason' => $reason,
                'created_by' => $adminUserId,
            ]);

            AuditLog::record('invoice.voided', Invoice::class, $invoice->id, ['status' => $oldStatus], [
                'status' => 'voided',
                'reason' => $reason,
            ]);

            return $invoice->fresh(['items', 'payments', 'adjustments']);
        });
    }

    public function refundInvoice(Invoice $invoice, float $amount, string $method, string $reason, ?int $adminUserId = null): Invoice
    {
        return DB::transaction(function () use ($invoice, $amount, $method, $reason, $adminUserId) {
            $refundPaise = $this->toPaise($amount);
            $alreadyRefunded = $this->toPaise($invoice->refunded_amount);
            $maxRefundable = $this->toPaise($invoice->grand_total) - $alreadyRefunded;

            if ($refundPaise <= 0 || $refundPaise > $maxRefundable) {
                throw ValidationException::withMessages(['amount' => 'Invalid refund amount.']);
            }

            $newRefunded = $alreadyRefunded + $refundPaise;
            $isFull = $newRefunded >= $this->toPaise($invoice->grand_total);

            $invoice->update([
                'refunded_amount' => $this->fromPaise($newRefunded),
                'status' => $isFull ? 'refunded' : 'partially_refunded',
            ]);

            InvoiceAdjustment::create([
                'invoice_id' => $invoice->id,
                'type' => $isFull ? 'refund' : 'partial_refund',
                'amount' => $this->fromPaise($refundPaise),
                'refund_method' => $method,
                'reason' => $reason,
                'created_by' => $adminUserId,
            ]);

            AuditLog::record('invoice.refunded', Invoice::class, $invoice->id, null, [
                'amount' => $this->fromPaise($refundPaise),
                'reason' => $reason,
            ]);

            return $invoice->fresh(['items', 'payments', 'adjustments']);
        });
    }

    private function generateNextInvoiceNumber(string $prefix, int $year): string
    {
        $pattern = "{$prefix}-{$year}-%";
        $last = Invoice::where('invoice_number', 'like', $pattern)
            ->orderByDesc('id')
            ->lockForUpdate()
            ->value('invoice_number');

        $seq = 1;
        if ($last && preg_match('/(\d+)$/', $last, $m)) {
            $seq = ((int) $m[1]) + 1;
        }
        return sprintf('%s-%d-%06d', $prefix, $year, $seq);
    }

    private function toPaise(string|int|float $amount): int
    {
        return (int) round(((float) $amount) * 100);
    }

    private function fromPaise(int $paise): string
    {
        return number_format($paise / 100, 2, '.', '');
    }
}
