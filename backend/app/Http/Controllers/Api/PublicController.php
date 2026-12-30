<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AnimationSequence;
use App\Models\BusinessSetting;
use App\Models\Combo;
use App\Models\Coupon;
use App\Models\GalleryItem;
use App\Models\PromotionalPoster;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\WebsiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PublicController extends Controller
{
    public function bootstrap(): JsonResponse
    {
        $now = now('Asia/Kolkata');

        $settings = BusinessSetting::where('is_public', true)->pluck('value', 'key');
        $contents = WebsiteContent::where('is_active', true)->get()->keyBy('section_key');

        $activePosters = PromotionalPoster::where('is_active', true)
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>=', $now))
            ->orderByDesc('priority')
            ->get();

        $activeCombos = Combo::with('items.service', 'items.variant')
            ->where('is_active', true)
            ->where('show_on_website', true)
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>=', $now))
            ->orderBy('display_order')
            ->get();

        $publicCoupons = Coupon::where('is_active', true)
            ->where('show_on_website', true)
            ->where(fn ($q) => $q->whereNull('starts_at')->orWhere('starts_at', '<=', $now))
            ->where(fn ($q) => $q->whereNull('expires_at')->orWhere('expires_at', '>=', $now))
            ->get(['id', 'code', 'name', 'description', 'discount_type', 'value', 'min_bill_amount', 'expires_at']);

        return response()->json([
            'settings' => $settings,
            'contents' => $contents,
            'posters' => $activePosters,
            'combos' => $activeCombos,
            'coupons' => $publicCoupons,
        ]);
    }

    public function categories(): JsonResponse
    {
        $categories = ServiceCategory::where('is_active', true)
            ->where('is_published', true)
            ->withCount(['publishedServices as service_count'])
            ->with(['publishedServices' => fn ($q) => $q->where('price_verified', true)->whereNotNull('base_price')->orderBy('base_price')])
            ->orderBy('display_order')
            ->get()
            ->map(function ($cat) {
                $minPrice = $cat->publishedServices->min('base_price');
                return [
                    'id' => $cat->id,
                    'name' => $cat->name,
                    'slug' => $cat->slug,
                    'description' => $cat->description,
                    'accent_color' => $cat->accent_color,
                    'image_url' => $cat->image_url,
                    'is_featured' => $cat->is_featured,
                    'service_count' => $cat->service_count,
                    'starting_price' => $minPrice !== null ? (float) $minPrice : null,
                ];
            });

        return response()->json(['data' => $categories]);
    }

    public function services(Request $request): JsonResponse
    {
        $query = Service::with(['category:id,name,slug,accent_color', 'variants' => fn ($q) => $q->where('is_active', true)])
            ->where('is_active', true)
            ->where('is_published', true);

        if ($search = trim((string) $request->get('q'))) {
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        if ($categorySlug = $request->get('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $categorySlug));
        }

        if ($gender = $request->get('gender')) {
            if (in_array($gender, ['men', 'women', 'unisex'], true)) {
                $query->where(fn ($q) => $q->where('gender', $gender)->orWhere('gender', 'unisex'));
            }
        }

        match ($request->get('sort')) {
            'price_asc' => $query->orderByRaw('base_price IS NULL, base_price ASC'),
            'price_desc' => $query->orderByRaw('base_price IS NULL, base_price DESC'),
            'name' => $query->orderBy('name'),
            default => $query->orderBy('display_order'),
        };

        return response()->json(['data' => $query->get()]);
    }

    public function gallery(): JsonResponse
    {
        $items = GalleryItem::where('is_published', true)
            ->orderByDesc('is_featured')
            ->orderBy('display_order')
            ->get();

        return response()->json(['data' => $items]);
    }

    public function animations(): JsonResponse
    {
        $sequences = AnimationSequence::with(['scenes' => fn ($q) => $q->where('is_active', true)])
            ->where('is_active', true)
            ->orderBy('display_order')
            ->get();

        return response()->json(['data' => $sequences]);
    }
}
