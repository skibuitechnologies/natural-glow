<?php

use App\Http\Controllers\Api\Admin\CatalogController;
use App\Http\Controllers\Api\Admin\DashboardController;
use App\Http\Controllers\Api\Admin\PosController;
use App\Http\Controllers\Api\Admin\PrinterBridgeController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\PublicController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Public APIs (no authentication required)
    Route::prefix('public')->group(function () {
        Route::get('/bootstrap', [PublicController::class, 'bootstrap']);
        Route::get('/categories', [PublicController::class, 'categories']);
        Route::get('/services', [PublicController::class, 'services']);
        Route::get('/gallery', [PublicController::class, 'gallery']);
        Route::get('/animations', [PublicController::class, 'animations']);
    });

    // Admin authentication (no public registration!)
    Route::post('/auth/login', [AuthController::class, 'login'])->middleware('throttle:10,1');

    // Local Python print bridge endpoints (authenticated via X-Printer-Token)
    Route::prefix('print-bridge')->group(function () {
        Route::get('/jobs', [PrinterBridgeController::class, 'pollJobs']);
        Route::post('/jobs/{jobUid}/status', [PrinterBridgeController::class, 'reportJobStatus']);
    });

    // Protected Admin APIs (single admin role via Laravel Sanctum)
    Route::middleware('auth:sanctum')->prefix('admin')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::post('/change-password', [AuthController::class, 'changePassword']);

        Route::get('/dashboard/overview', [DashboardController::class, 'overview']);

        // Service & Category management
        Route::get('/categories', [CatalogController::class, 'categories']);
        Route::post('/categories', [CatalogController::class, 'storeCategory']);
        Route::get('/services', [CatalogController::class, 'services']);
        Route::post('/services', [CatalogController::class, 'storeService']);
        Route::put('/services/{service}', [CatalogController::class, 'updateService']);
        Route::delete('/services/{service}', [CatalogController::class, 'archiveService']);

        // POS Billing & Invoice History
        Route::get('/invoices', [PosController::class, 'index']);
        Route::post('/invoices', [PosController::class, 'store']);
        Route::get('/invoices/{invoice}', [PosController::class, 'show']);
        Route::post('/invoices/{invoice}/void', [PosController::class, 'void']);
        Route::post('/invoices/{invoice}/refund', [PosController::class, 'refund']);
        Route::get('/invoices/{invoice}/pdf', [PosController::class, 'pdf']);
        Route::post('/invoices/{invoice}/print', [PosController::class, 'queuePrint']);

        // Printer devices & test printing
        Route::get('/printers', [PrinterBridgeController::class, 'devices']);
        Route::post('/printers', [PrinterBridgeController::class, 'registerDevice']);
        Route::post('/printers/{device}/test-print', [PrinterBridgeController::class, 'testPrint']);
    });
});
