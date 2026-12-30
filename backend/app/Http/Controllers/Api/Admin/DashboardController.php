<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Combo;
use App\Models\Coupon;
use App\Models\Invoice;
use App\Models\InvoiceItem;
use App\Models\Service;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function overview(): JsonResponse
    {
        $now = now('Asia/Kolkata');
        $today = $now->toDateString();
        $monthStart = $now->copy()->startOfMonth()->toDateTimeString();

        $todayInvoices = Invoice::whereDate('billed_at', $today)->where('status', '!=', 'voided');
        $todayRevenue = (float) (clone $todayInvoices)->sum(DB::raw('grand_total - refunded_amount'));
        $todayCount = (clone $todayInvoices)->count();

        $monthlyRevenue = (float) Invoice::where('billed_at', '>=', $monthStart)
            ->where('status', '!=', 'voided')
            ->sum(DB::raw('grand_total - refunded_amount'));

        $avgBill = $todayCount > 0 ? round($todayRevenue / $todayCount, 2) : 0;

        $paymentBreakdown = Invoice::whereDate('billed_at', $today)
            ->where('status', '!=', 'voided')
            ->select('payment_method', DB::raw('COUNT(*) as count'), DB::raw('SUM(grand_total - refunded_amount) as total'))
            ->groupBy('payment_method')
            ->get();

        $popularServices = InvoiceItem::select('name_snapshot', DB::raw('SUM(quantity) as qty'), DB::raw('SUM(line_total) as revenue'))
            ->groupBy('name_snapshot')
            ->orderByDesc('qty')
            ->limit(6)
            ->get();

        $recentTransactions = Invoice::with('items')
            ->orderByDesc('billed_at')
            ->limit(10)
            ->get(['id', 'invoice_number', 'customer_name_snapshot', 'grand_total', 'payment_method', 'status', 'billed_at']);

        return response()->json([
            'today_revenue' => $todayRevenue,
            'today_invoice_count' => $todayCount,
            'monthly_revenue' => $monthlyRevenue,
            'average_bill_value' => $avgBill,
            'active_services' => Service::where('is_active', true)->where('is_published', true)->count(),
            'unverified_services' => Service::where('price_verified', false)->count(),
            'active_offers' => Combo::where('is_active', true)->count() + Coupon::where('is_active', true)->count(),
            'payment_breakdown' => $paymentBreakdown,
            'popular_services' => $popularServices,
            'recent_transactions' => $recentTransactions,
        ]);
    }
}
