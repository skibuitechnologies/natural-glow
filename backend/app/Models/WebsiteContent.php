<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteContent extends Model
{
    protected $fillable = ['section_key', 'title', 'subtitle', 'body', 'cta_label', 'cta_url', 'metadata', 'is_active'];
    protected $casts = ['metadata' => 'array', 'is_active' => 'boolean'];
}
