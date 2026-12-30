<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Invoice extends Model
{
    protected $fillable = [
        'invoice_number', 'idempotency_key', 'customer_id',
        'customer_name_snapshot', 'customer_phone_snapshot', 'business_snapshot',
        'status', 'currency', 'subtotal', 'discount_total',
        'manual_discount_amount', 'coupon_id', 'coupon_code_snapshot',
        'coupon_discount_amount', 'tax_enabled', 'tax_mode', 'tax_rate',
        'tax_amount', 'grand_total', 'amount_received', 'change_returned',
        'refunded_amount', 'payment_method', 'notes', 'void_reason',
        'voided_at', 'created_by', 'billed_at',
    ];

    protected $casts = [
        'business_snapshot' => 'array',
        'tax_enabled' => 'boolean',
        'subtotal' => 'decimal:2',
        'discount_total' => 'decimal:2',
        'manual_discount_amount' => 'decimal:2',
        'coupon_discount_amount' => 'decimal:2',
        'tax_rate' => 'decimal:2',
        'tax_amount' => 'decimal:2',
        'grand_total' => 'decimal:2',
        'amount_received' => 'decimal:2',
        'change_returned' => 'decimal:2',
        'refunded_amount' => 'decimal:2',
        'voided_at' => 'datetime',
        'billed_at' => 'datetime',
    ];

    public function customer(): BelongsTo
    {
        return $this->belongsTo(Customer::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(InvoiceItem::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(InvoicePayment::class);
    }

    public function adjustments(): HasMany
    {
        return $this->hasMany(InvoiceAdjustment::class);
    }
}
