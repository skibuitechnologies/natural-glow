<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Service extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'category_id', 'name', 'slug', 'short_description', 'description', 'gender',
        'base_price', 'duration_minutes', 'thumbnail_id', 'thumbnail_url',
        'additional_images', 'is_featured', 'is_active', 'is_published',
        'price_verified', 'brochure_price_notes', 'display_order',
    ];

    protected $casts = [
        'base_price' => 'decimal:2',
        'additional_images' => 'array',
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'is_published' => 'boolean',
        'price_verified' => 'boolean',
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(ServiceCategory::class, 'category_id');
    }

    public function variants(): HasMany
    {
        return $this->hasMany(ServiceVariant::class)->orderBy('display_order');
    }
}
