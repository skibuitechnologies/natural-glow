<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class PrinterDevice extends Model
{
    protected $fillable = [
        'name', 'connection_type', 'windows_printer_name', 'ip_address', 'port',
        'paper_width', 'encoding', 'print_logo', 'auto_cut',
        'pairing_token_hash', 'is_default', 'is_active', 'status',
        'last_seen_at', 'last_error',
    ];

    protected $hidden = ['pairing_token_hash'];

    protected $casts = [
        'print_logo' => 'boolean',
        'auto_cut' => 'boolean',
        'is_default' => 'boolean',
        'is_active' => 'boolean',
        'last_seen_at' => 'datetime',
    ];

    public function printJobs(): HasMany
    {
        return $this->hasMany(PrintJob::class);
    }
}
