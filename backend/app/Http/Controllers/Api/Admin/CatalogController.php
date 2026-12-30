<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\ServiceVariant;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class CatalogController extends Controller
{
    public function categories(): JsonResponse
    {
        return response()->json([
            'data' => ServiceCategory::withCount('services')->orderBy('display_order')->get(),
        ]);
    }

    public function storeCategory(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'description' => ['nullable', 'string'],
            'accent_color' => ['nullable', 'string', 'max:16'],
            'image_url' => ['nullable', 'string', 'max:500'],
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
            'display_order' => ['integer'],
        ]);
        $data['slug'] = Str::slug($data['name']);
        $cat = ServiceCategory::create($data);
        AuditLog::record('category.created', ServiceCategory::class, $cat->id, null, $data);
        return response()->json(['data' => $cat], 201);
    }

    public function services(Request $request): JsonResponse
    {
        $query = Service::with(['category:id,name,slug', 'variants'])->orderBy('display_order');
        if ($catId = $request->get('category_id')) {
            $query->where('category_id', $catId);
        }
        if ($request->boolean('unverified_only')) {
            $query->where('price_verified', false);
        }
        return response()->json(['data' => $query->get()]);
    }

    public function storeService(Request $request): JsonResponse
    {
        $data = $request->validate([
            'category_id' => ['required', 'exists:service_categories,id'],
            'name' => ['required', 'string', 'max:180'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'gender' => ['required', 'in:men,women,unisex,unspecified'],
            'base_price' => ['nullable', 'numeric', 'min:0'],
            'duration_minutes' => ['nullable', 'integer', 'min:1'],
            'price_verified' => ['boolean'],
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
            'is_active' => ['boolean'],
            'brochure_price_notes' => ['nullable', 'string'],
            'variants' => ['nullable', 'array'],
        ]);

        $variants = $data['variants'] ?? [];
        unset($data['variants']);
        $data['slug'] = Str::slug($data['name']) . '-' . Str::lower(Str::random(4));

        $service = Service::create($data);
        foreach ($variants as $i => $v) {
            ServiceVariant::create([
                'service_id' => $service->id,
                'name' => $v['name'],
                'hair_length' => $v['hair_length'] ?? null,
                'price' => $v['price'] ?? null,
                'price_verified' => (bool) ($v['price_verified'] ?? false),
                'is_active' => true,
                'display_order' => $i + 1,
            ]);
        }

        AuditLog::record('service.created', Service::class, $service->id, null, $service->toArray());
        return response()->json(['data' => $service->load(['category', 'variants'])], 201);
    }

    public function updateService(Request $request, Service $service): JsonResponse
    {
        $old = $service->toArray();
        $data = $request->validate([
            'category_id' => ['sometimes', 'exists:service_categories,id'],
            'name' => ['sometimes', 'string', 'max:180'],
            'short_description' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'gender' => ['sometimes', 'in:men,women,unisex,unspecified'],
            'base_price' => ['nullable', 'numeric', 'min:0'],
            'duration_minutes' => ['nullable', 'integer', 'min:1'],
            'price_verified' => ['boolean'],
            'is_featured' => ['boolean'],
            'is_published' => ['boolean'],
            'is_active' => ['boolean'],
            'brochure_price_notes' => ['nullable', 'string'],
        ]);

        $service->update($data);
        AuditLog::record('service.updated', Service::class, $service->id, $old, $service->toArray());
        return response()->json(['data' => $service->fresh(['category', 'variants'])]);
    }

    public function archiveService(Service $service): JsonResponse
    {
        $service->update(['is_active' => false, 'is_published' => false]);
        $service->delete(); // Soft delete so historical invoices remain intact
        AuditLog::record('service.archived', Service::class, $service->id);
        return response()->json(['message' => 'Service archived safely.']);
    }
}
