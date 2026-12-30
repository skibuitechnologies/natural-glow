<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GalleryItem extends Model
{
    protected $fillable = [
        'title', 'category', 'caption', 'media_asset_id', 'image_url',
        'before_image_url', 'is_featured', 'is_published', 'display_order',
    ];
    protected $casts = ['is_featured' => 'boolean', 'is_published' => 'boolean'];
}
