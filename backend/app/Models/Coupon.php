<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Coupon extends Model
{
    protected $fillable = [
        'code', 'name', 'description', 'discount_type', 'value',
        'min_bill_amount', 'max_discount_amount', 'starts_at', 'expires_at',
        'usage_limit', 'used_count', 'applicable_service_ids',
        'applicable_category_ids', 'is_active', 'show_on_website',
    ];

    protected $casts = [
        'value' => 'decimal:2',
        'min_bill_amount' => 'decimal:2',
        'max_discount_amount' => 'decimal:2',
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'applicable_service_ids' => 'array',
        'applicable_category_ids' => 'array',
        'is_active' => 'boolean',
        'show_on_website' => 'boolean',
    ];

    public function isCurrentlyValid(?float $billAmount = null): bool
    {
        if (!$this->is_active) {
            return false;
        }
        $now = now('Asia/Kolkata');
        if ($this->starts_at && $now->lt($this->starts_at)) {
            return false;
        }
        if ($this->expires_at && $now->gt($this->expires_at)) {
            return false;
        }
        if ($this->usage_limit !== null && $this->used_count >= $this->usage_limit) {
            return false;
        }
        if ($billAmount !== null && $billAmount < (float) $this->min_bill_amount) {
            return false;
        }
        return true;
    }
}
