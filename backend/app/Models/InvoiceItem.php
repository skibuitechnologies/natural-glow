<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InvoiceItem extends Model
{
    protected $fillable = [
        'invoice_id', 'item_type', 'service_id', 'service_variant_id', 'combo_id',
        'name_snapshot', 'variant_snapshot', 'category_snapshot',
        'combo_contents_snapshot', 'quantity', 'unit_price', 'discount_amount', 'line_total',
    ];

    protected $casts = [
        'combo_contents_snapshot' => 'array',
        'unit_price' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'line_total' => 'decimal:2',
    ];

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
