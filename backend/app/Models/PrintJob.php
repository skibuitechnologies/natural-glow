<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PrintJob extends Model
{
    protected $fillable = [
        'job_uid', 'printer_device_id', 'invoice_id', 'job_type',
        'paper_width', 'status', 'payload', 'attempts', 'error_message',
        'sent_at', 'confirmed_at', 'created_by',
    ];

    protected $casts = [
        'payload' => 'array',
        'sent_at' => 'datetime',
        'confirmed_at' => 'datetime',
    ];

    public function device(): BelongsTo
    {
        return $this->belongsTo(PrinterDevice::class, 'printer_device_id');
    }

    public function invoice(): BelongsTo
    {
        return $this->belongsTo(Invoice::class);
    }
}
