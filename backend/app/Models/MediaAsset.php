<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediaAsset extends Model
{
    protected $fillable = [
        'original_name', 'file_name', 'disk', 'path', 'webp_path', 'thumbnail_path',
        'mime_type', 'size_bytes', 'width', 'height', 'alt_text', 'collection', 'uploaded_by',
    ];
}
