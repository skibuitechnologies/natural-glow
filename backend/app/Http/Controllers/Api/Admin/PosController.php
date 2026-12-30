<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Invoice;
use App\Models\PrintJob;
use App\Models\PrinterDevice;
use App\Services\BillingService;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class PosController extends Controller
{
    public function __construct(private BillingService $billing) {}

    public function index(Request $request): JsonResponse
    {
        $query = Invoice::with(['items', 'payments'])->orderByDesc('billed_at');

        if ($search = trim((string) $request->get('q'))) {
            $query->where(function ($q) use ($search) {
                $q->where('invoice_number', 'like', "%{$search}%")
                  ->orWhere('customer_name_snapshot', 'like', "%{$search}%")
                  ->orWhere('customer_phone_snapshot', 'like', "%{$search}%");
            });
        }
        if ($status = $request->get('status')) {
            $query->where('status', $status);
        }
        if ($method = $request->get('payment_method')) {
            $query->where('payment_method', $method);
        }
        if ($from = $request->get('from')) {
            $query->whereDate('billed_at', '>=', $from);
        }
        if ($to = $request->get('to')) {
            $query->whereDate('billed_at', '<=', $to);
        }

        return response()->json($query->paginate(25));
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'idempotency_key' => ['nullable', 'string', 'max:100'],
            'customer_id' => ['nullable', 'integer', 'exists:customers,id'],
            'customer_name' => ['nullable', 'string', 'max:120'],
            'customer_phone' => ['nullable', 'string', 'max:20'],
            'payment_method' => ['required', 'string', 'in:cash,upi,card,mixed,other'],
            'amount_received' => ['nullable', 'numeric', 'min:0'],
            'manual_discount_type' => ['nullable', 'in:percentage,fixed'],
            'manual_discount_value' => ['nullable', 'numeric', 'min:0'],
            'coupon_code' => ['nullable', 'string', 'max:60'],
            'notes' => ['nullable', 'string', 'max:500'],
            'items' => ['required', 'array', 'min:1'],
            'items.*.item_type' => ['required', 'in:service,combo'],
            'items.*.service_id' => ['nullable', 'integer'],
            'items.*.service_variant_id' => ['nullable', 'integer'],
            'items.*.combo_id' => ['nullable', 'integer'],
            'items.*.quantity' => ['required', 'integer', 'min:1', 'max:99'],
            'payments' => ['nullable', 'array'],
            'payments.*.method' => ['required_with:payments', 'string'],
            'payments.*.amount' => ['required_with:payments', 'numeric', 'min:0'],
        ]);

        $invoice = $this->billing->createInvoice($validated, $request->user()?->id);
        return response()->json(['data' => $invoice], 201);
    }

    public function show(Invoice $invoice): JsonResponse
    {
        return response()->json(['data' => $invoice->load(['items', 'payments', 'adjustments', 'customer'])]);
    }

    public function void(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate(['reason' => ['required', 'string', 'min:3', 'max:500']]);
        return response()->json(['data' => $this->billing->voidInvoice($invoice, $data['reason'], $request->user()?->id)]);
    }

    public function refund(Request $request, Invoice $invoice): JsonResponse
    {
        $data = $request->validate([
            'amount' => ['required', 'numeric', 'gt:0'],
            'method' => ['required', 'string', 'max:32'],
            'reason' => ['required', 'string', 'min:3', 'max:500'],
        ]);
        return response()->json([
            'data' => $this->billing->refundInvoice($invoice, $data['amount'], $data['method'], $data['reason'], $request->user()?->id),
        ]);
    }

    public function pdf(Request $request, Invoice $invoice)
    {
        $invoice->load(['items', 'payments']);
        $format = in_array($request->get('format'), ['58mm', '80mm', 'a4'], true) ? $request->get('format') : 'a4';
        $pdf = Pdf::loadView('invoices.pdf', ['invoice' => $invoice, 'format' => $format]);
        if ($format === '80mm') {
            $pdf->setPaper([0, 0, 226.77, 680], 'portrait');
        } elseif ($format === '58mm') {
            $pdf->setPaper([0, 0, 164.41, 680], 'portrait');
        } else {
            $pdf->setPaper('a4', 'portrait');
        }
        return $pdf->download("{$invoice->invoice_number}.pdf");
    }

    public function queuePrint(Request $request, Invoice $invoice): JsonResponse
    {
        $invoice->load(['items', 'payments']);
        $device = $request->get('printer_device_id')
            ? PrinterDevice::find($request->get('printer_device_id'))
            : PrinterDevice::where('is_active', true)->where('is_default', true)->first();

        $job = PrintJob::create([
            'job_uid' => (string) Str::uuid(),
            'printer_device_id' => $device?->id,
            'invoice_id' => $invoice->id,
            'job_type' => $request->get('reprint') ? 'reprint' : 'invoice',
            'paper_width' => $request->get('paper_width', $device?->paper_width ?? '80mm'),
            'status' => 'queued',
            'payload' => [
                'invoice' => $invoice->toArray(),
                'printer' => $device ? [
                    'connection_type' => $device->connection_type,
                    'windows_printer_name' => $device->windows_printer_name,
                    'ip_address' => $device->ip_address,
                    'port' => $device->port,
                    'paper_width' => $device->paper_width,
                    'encoding' => $device->encoding,
                    'auto_cut' => $device->auto_cut,
                ] : null,
            ],
            'created_by' => $request->user()?->id,
        ]);

        return response()->json(['data' => $job], 201);
    }
}
