<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class ServiceCategory extends Model
{
    use SoftDeletes;

    protected $fillable = [
        'name', 'slug', 'description', 'accent_color', 'image_id', 'image_url',
        'is_featured', 'is_active', 'is_published', 'display_order',
    ];

    protected $casts = [
        'is_featured' => 'boolean',
        'is_active' => 'boolean',
        'is_published' => 'boolean',
    ];

    public function services(): HasMany
    {
        return $this->hasMany(Service::class, 'category_id')->orderBy('display_order');
    }

    public function publishedServices(): HasMany
    {
        return $this->services()->where('is_active', true)->where('is_published', true);
    }
}
