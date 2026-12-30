<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\PrinterDevice;
use App\Models\PrintJob;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Manages local Python thermal print bridge pairing, outbound HTTPS job polling,
 * and strict queued/sent/confirmed/failed status tracking.
 */
class PrinterBridgeController extends Controller
{
    public function devices(): JsonResponse
    {
        return response()->json(['data' => PrinterDevice::orderByDesc('is_default')->get()]);
    }

    public function registerDevice(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'connection_type' => ['required', 'in:usb_spooler,escpos_usb,lan_wifi'],
            'windows_printer_name' => ['nullable', 'string', 'max:200'],
            'ip_address' => ['nullable', 'ip'],
            'port' => ['nullable', 'integer', 'min:1', 'max:65535'],
            'paper_width' => ['required', 'in:58mm,80mm,a4'],
            'encoding' => ['nullable', 'string', 'max:32'],
            'auto_cut' => ['nullable', 'boolean'],
            'is_default' => ['nullable', 'boolean'],
        ]);

        if (!empty($data['is_default'])) {
            PrinterDevice::query()->update(['is_default' => false]);
        }

        // Plaintext pairing token is returned ONCE on creation; only SHA-256 hash is stored
        $plainToken = 'ngpb_' . Str::random(48);
        $device = PrinterDevice::create(array_merge($data, [
            'port' => $data['port'] ?? 9100,
            'encoding' => $data['encoding'] ?? 'utf-8',
            'pairing_token_hash' => hash('sha256', $plainToken),
            'status' => 'offline',
        ]));

        return response()->json([
            'data' => $device,
            'pairing_token' => $plainToken,
            'warning' => 'Save this pairing token in print-bridge/config.json now. It will not be shown again.',
        ], 201);
    }

    public function testPrint(PrinterDevice $device): JsonResponse
    {
        $job = PrintJob::create([
            'job_uid' => (string) Str::uuid(),
            'printer_device_id' => $device->id,
            'job_type' => 'test',
            'paper_width' => $device->paper_width,
            'status' => 'queued',
            'payload' => [
                'message' => 'Nature Glow Family Salon — Thermal Printer Test OK',
                'timestamp' => now('Asia/Kolkata')->toIso8601String(),
                'printer' => [
                    'connection_type' => $device->connection_type,
                    'windows_printer_name' => $device->windows_printer_name,
                    'ip_address' => $device->ip_address,
                    'port' => $device->port,
                    'paper_width' => $device->paper_width,
                    'auto_cut' => $device->auto_cut,
                ],
            ],
            'created_by' => auth()->id(),
        ]);

        return response()->json(['data' => $job], 201);
    }

    /**
     * Outbound HTTPS polling endpoint called by the salon's local Python print bridge.
     * Authenticated via X-Printer-Token header.
     */
    public function pollJobs(Request $request): JsonResponse
    {
        $device = $this->authenticateBridge($request);
        if (!$device) {
            return response()->json(['message' => 'Unauthorized bridge token.'], 401);
        }

        $device->update(['status' => 'online', 'last_seen_at' => now('Asia/Kolkata')]);

        $jobs = PrintJob::where('status', 'queued')
            ->where(fn ($q) => $q->whereNull('printer_device_id')->orWhere('printer_device_id', $device->id))
            ->orderBy('id')
            ->limit(5)
            ->get();

        foreach ($jobs as $job) {
            $job->update([
                'status' => 'sent',
                'sent_at' => now('Asia/Kolkata'),
                'attempts' => $job->attempts + 1,
            ]);
        }

        return response()->json(['jobs' => $jobs]);
    }

    public function reportJobStatus(Request $request, string $jobUid): JsonResponse
    {
        $device = $this->authenticateBridge($request);
        if (!$device) {
            return response()->json(['message' => 'Unauthorized bridge token.'], 401);
        }

        $data = $request->validate([
            'status' => ['required', 'in:confirmed,failed'],
            'error_message' => ['nullable', 'string', 'max:500'],
        ]);

        $job = PrintJob::where('job_uid', $jobUid)->firstOrFail();
        $job->update([
            'status' => $data['status'],
            'error_message' => $data['error_message'] ?? null,
            'confirmed_at' => $data['status'] === 'confirmed' ? now('Asia/Kolkata') : null,
        ]);

        if ($data['status'] === 'failed') {
            $device->update(['last_error' => $data['error_message'] ?? 'Print failed']);
        }

        return response()->json(['data' => $job]);
    }

    private function authenticateBridge(Request $request): ?PrinterDevice
    {
        $token = (string) $request->header('X-Printer-Token', '');
        if (!$token) {
            return null;
        }
        return PrinterDevice::where('is_active', true)
            ->where('pairing_token_hash', hash('sha256', $token))
            ->first();
    }
}
