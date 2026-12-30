<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Customer extends Model
{
    protected $fillable = ['name', 'phone', 'notes', 'visit_count', 'total_spent', 'last_visit_at', 'marketing_consent'];
    protected $casts = [
        'total_spent' => 'decimal:2',
        'last_visit_at' => 'datetime',
        'marketing_consent' => 'boolean',
    ];

    public function invoices(): HasMany
    {
        return $this->hasMany(Invoice::class)->orderByDesc('billed_at');
    }
}
