<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Combo extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'description', 'image_id', 'image_url',
        'original_value', 'selling_price', 'discount_amount',
        'starts_at', 'expires_at', 'is_active', 'show_on_website',
        'available_in_pos', 'display_order',
    ];

    protected $casts = [
        'original_value' => 'decimal:2',
        'selling_price' => 'decimal:2',
        'discount_amount' => 'decimal:2',
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'is_active' => 'boolean',
        'show_on_website' => 'boolean',
        'available_in_pos' => 'boolean',
    ];

    public function items(): HasMany
    {
        return $this->hasMany(ComboItem::class);
    }
}
