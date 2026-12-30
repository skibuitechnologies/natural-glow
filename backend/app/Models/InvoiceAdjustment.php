<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class InvoiceAdjustment extends Model
{
    protected $fillable = ['invoice_id', 'type', 'amount', 'refund_method', 'reason', 'created_by'];
    protected $casts = ['amount' => 'decimal:2'];
}
