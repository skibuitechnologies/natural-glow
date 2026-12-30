<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class AnimationSceneMapping extends Model
{
    protected $fillable = [
        'animation_sequence_id', 'scene_key', 'eyebrow', 'title', 'description',
        'start_frame', 'end_frame', 'service_category_slug', 'accent_color',
        'cta_label', 'cta_href', 'align', 'is_active', 'display_order',
    ];
    protected $casts = ['is_active' => 'boolean'];
}
