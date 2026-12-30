<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Discount extends Model
{
    protected $fillable = [
        'name', 'description', 'discount_type', 'value', 'scope', 'target_id',
        'min_bill_amount', 'max_discount_amount', 'allow_stacking',
        'starts_at', 'expires_at', 'is_active', 'show_on_website',
    ];

    protected $casts = [
        'value' => 'decimal:2',
        'min_bill_amount' => 'decimal:2',
        'max_discount_amount' => 'decimal:2',
        'allow_stacking' => 'boolean',
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'is_active' => 'boolean',
        'show_on_website' => 'boolean',
    ];
}
