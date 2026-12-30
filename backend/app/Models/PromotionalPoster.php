<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PromotionalPoster extends Model
{
    protected $fillable = [
        'title', 'description', 'image_id', 'image_url', 'mobile_image_url',
        'button_text', 'button_url', 'starts_at', 'expires_at',
        'is_active', 'priority', 'popup_frequency', 'delay_ms',
    ];

    protected $casts = [
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'is_active' => 'boolean',
    ];
}
