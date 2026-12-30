<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ServiceVariant extends Model
{
    protected $fillable = [
        'service_id', 'name', 'hair_length', 'price', 'duration_minutes',
        'price_verified', 'is_active', 'display_order',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'price_verified' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function service(): BelongsTo
    {
        return $this->belongsTo(Service::class);
    }
}
