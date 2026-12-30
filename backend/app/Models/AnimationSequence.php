<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class AnimationSequence extends Model
{
    protected $fillable = [
        'sequence_key', 'label', 'asset_path', 'poster_path', 'frame_count',
        'source_fps', 'aspect_ratio', 'is_mobile_variant', 'is_active', 'display_order',
    ];
    protected $casts = [
        'aspect_ratio' => 'float',
        'is_mobile_variant' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function scenes(): HasMany
    {
        return $this->hasMany(AnimationSceneMapping::class)->orderBy('display_order');
    }
}
