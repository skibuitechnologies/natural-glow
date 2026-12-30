<?php

namespace Database\Seeders;

use App\Models\Service;
use App\Models\ServiceCategory;
use App\Models\ServiceVariant;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

/**
 * Seeds the Nature Glow Family Salon service catalogue from the client's printed brochure.
 * Uncertain, unclear, or missing prices are strictly marked price_verified = false
 * and are NOT allowed to be auto-billed until verified by the administrator.
 */
class ServiceCatalogueSeeder extends Seeder
{
    public function run(): void
    {
        $catalogue = [
            [
                'name' => 'Haircuts & Styling',
                'slug' => 'haircut',
                'accent_color' => '#D4AF37',
                'description' => 'Precision haircuts, straight cuts, U-cuts, and modern styling tailored for a clean finish.',
                'is_featured' => true,
                'services' => [
                    [
                        'name' => 'Basic Haircut (Straight Cut / U Cut)',
                        'gender' => 'women',
                        'base_price' => 200,
                        'price_verified' => true,
                        'notes' => 'Brochure lists "[Straight Cut] U cut" — 200.',
                    ],
                    [
                        'name' => 'Advanced Haircut',
                        'gender' => 'women',
                        'base_price' => 600,
                        'price_verified' => true,
                    ],
                ],
            ],
            [
                'name' => "Men's Grooming",
                'slug' => 'mens-grooming',
                'accent_color' => '#B8F52B',
                'description' => 'Draft men’s grooming services. Publish once verified prices are configured in Admin.',
                'is_featured' => true,
                'services' => [
                    ['name' => "Men's Haircut", 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                    ['name' => 'Beard Trim', 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                    ['name' => 'Shaving', 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                    ['name' => 'Hair Styling', 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                    ['name' => 'Hair Wash', 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                    ['name' => "Men's Facial", 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                    ['name' => "Men's Head Massage", 'gender' => 'men', 'base_price' => null, 'price_verified' => false, 'published' => false, 'notes' => 'Not listed in brochure — pending admin price.'],
                ],
            ],
            [
                'name' => 'Hair Colour',
                'slug' => 'hair-colour',
                'accent_color' => '#D94B85',
                'description' => 'Root touch-ups, ammonia-free care, and luminous global hair colour.',
                'is_featured' => true,
                'services' => [
                    ['name' => 'Root Touch Up', 'gender' => 'unisex', 'base_price' => 550, 'price_verified' => true],
                    ['name' => 'Ammonia-Free Root Touch Up', 'gender' => 'unisex', 'base_price' => 700, 'price_verified' => true],
                    [
                        'name' => 'Global Colour',
                        'gender' => 'unisex',
                        'base_price' => 900,
                        'price_verified' => true,
                        'variants' => [
                            ['name' => 'Small', 'hair_length' => 'S', 'price' => 900, 'price_verified' => true],
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => 1200, 'price_verified' => true],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => 1500, 'price_verified' => true],
                        ],
                    ],
                    [
                        'name' => 'Global Fashion Colour',
                        'gender' => 'unisex',
                        'base_price' => null,
                        'price_verified' => false,
                        'notes' => 'Brochure lists [S,M,L] without printed prices — verification required.',
                        'variants' => [
                            ['name' => 'Small', 'hair_length' => 'S', 'price' => null, 'price_verified' => false],
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => null, 'price_verified' => false],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => null, 'price_verified' => false],
                        ],
                    ],
                    [
                        'name' => 'Global Ammonia-Free Colour',
                        'gender' => 'unisex',
                        'base_price' => 1500,
                        'price_verified' => true,
                        'variants' => [
                            ['name' => 'Small', 'hair_length' => 'S', 'price' => 1500, 'price_verified' => true],
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => 1700, 'price_verified' => true],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => 1900, 'price_verified' => true],
                        ],
                    ],
                ],
            ],
            [
                'name' => 'Hair Spa',
                'slug' => 'hair-spa',
                'accent_color' => '#24C8ED',
                'description' => 'Targeted nourishment rituals for colour protection, frizz control, repair, and scalp health.',
                'is_featured' => true,
                'services' => [
                    ['name' => 'Colour Save Hair Spa', 'gender' => 'unisex', 'base_price' => 750, 'price_verified' => true],
                    ['name' => 'Frizz Ease Hair Spa', 'gender' => 'unisex', 'base_price' => 850, 'price_verified' => true],
                    ['name' => 'Repair and Rejuvenate', 'gender' => 'unisex', 'base_price' => 900, 'price_verified' => true],
                    ['name' => 'Anti-Hair Fall Treatment', 'gender' => 'unisex', 'base_price' => 1000, 'price_verified' => true],
                    ['name' => 'Anti-Dandruff Treatment', 'gender' => 'unisex', 'base_price' => 1000, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Hair Treatments',
                'slug' => 'hair-treatments',
                'accent_color' => '#D4AF37',
                'description' => 'Smoothing, straightening, keratin, and hair botox treatments for lasting shine.',
                'is_featured' => true,
                'services' => [
                    [
                        'name' => 'Smoothening',
                        'gender' => 'unisex',
                        'base_price' => 3999,
                        'price_verified' => true,
                        'variants' => [
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => 3999, 'price_verified' => true],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => 4999, 'price_verified' => true],
                        ],
                    ],
                    [
                        'name' => 'Straightening',
                        'gender' => 'unisex',
                        'base_price' => 3999,
                        'price_verified' => true,
                        'variants' => [
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => 3999, 'price_verified' => true],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => 4999, 'price_verified' => true],
                        ],
                    ],
                    [
                        'name' => 'Keratin',
                        'gender' => 'unisex',
                        'base_price' => 3999,
                        'price_verified' => true,
                        'variants' => [
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => 3999, 'price_verified' => true],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => 4999, 'price_verified' => true],
                        ],
                    ],
                    [
                        'name' => 'Hair Botox',
                        'gender' => 'unisex',
                        'base_price' => 3999,
                        'price_verified' => true,
                        'variants' => [
                            ['name' => 'Medium', 'hair_length' => 'M', 'price' => 3999, 'price_verified' => true],
                            ['name' => 'Large', 'hair_length' => 'L', 'price' => 4999, 'price_verified' => true],
                        ],
                    ],
                ],
            ],
            [
                'name' => 'Hair Wash & Blow Dry',
                'slug' => 'hair-wash-and-blow-dry',
                'accent_color' => '#24C8ED',
                'description' => 'Cleansing shampoo, conditioning wash, blast dry, and salon blow dry styling.',
                'services' => [
                    ['name' => 'Shampoo, Conditioning & Blast Dry', 'gender' => 'unisex', 'base_price' => 200, 'price_verified' => true],
                    [
                        'name' => 'Blow Dry (Medium / Long)',
                        'gender' => 'women',
                        'base_price' => null,
                        'price_verified' => false,
                        'notes' => 'Brochure shows "450 / 400" — order requires verification.',
                    ],
                    [
                        'name' => 'Advanced Blow Dry (Medium / Long)',
                        'gender' => 'women',
                        'base_price' => null,
                        'price_verified' => false,
                        'notes' => 'Brochure printed value "550-6505" appears misprinted — verification required.',
                    ],
                ],
            ],
            [
                'name' => 'Facial & Skincare',
                'slug' => 'facial',
                'accent_color' => '#8055FF',
                'description' => 'From aroma and chocolate facials to gold, oxygen, hydra, and bridal glow therapies.',
                'is_featured' => true,
                'services' => [
                    ['name' => 'Aroma Facial', 'gender' => 'unisex', 'base_price' => 750, 'price_verified' => true],
                    ['name' => 'Chocolate Facial', 'gender' => 'unisex', 'base_price' => 750, 'price_verified' => true],
                    ['name' => 'Skin Lightening Facial', 'gender' => 'unisex', 'base_price' => 1200, 'price_verified' => true],
                    ['name' => '21 Karat Gold Facial', 'gender' => 'unisex', 'base_price' => null, 'price_verified' => false, 'notes' => 'Missing price in brochure — verification required.'],
                    ['name' => 'Natural Brightening Facial', 'gender' => 'unisex', 'base_price' => 1300, 'price_verified' => true],
                    ['name' => 'Sensi Glow', 'gender' => 'unisex', 'base_price' => 1500, 'price_verified' => true],
                    ['name' => 'Platinum Facial', 'gender' => 'unisex', 'base_price' => 1700, 'price_verified' => true],
                    ['name' => 'Advanced Skin Lightening', 'gender' => 'unisex', 'base_price' => 1800, 'price_verified' => true],
                    ['name' => 'Advanced 24 Karat Gold Facial', 'gender' => 'unisex', 'base_price' => 2500, 'price_verified' => true],
                    ['name' => 'Oxygen Facial', 'gender' => 'unisex', 'base_price' => 3000, 'price_verified' => true],
                    ['name' => 'Hydra Facial', 'gender' => 'unisex', 'base_price' => 3500, 'price_verified' => true],
                    ['name' => 'Advanced Bridal Glow', 'gender' => 'women', 'base_price' => 4000, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Clean Up',
                'slug' => 'clean-up',
                'accent_color' => '#8055FF',
                'description' => 'Quick, restorative skin clean-ups and under-eye care.',
                'services' => [
                    ['name' => 'Aroma Clean Up', 'gender' => 'unisex', 'base_price' => 400, 'price_verified' => true],
                    ['name' => 'Platinum Glow', 'gender' => 'unisex', 'base_price' => 450, 'price_verified' => true],
                    ['name' => 'Skin Lightening', 'gender' => 'unisex', 'base_price' => 550, 'price_verified' => true],
                    ['name' => 'Advanced Under-Eye Treatment', 'gender' => 'unisex', 'base_price' => 650, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Detan & Bleach',
                'slug' => 'detan-and-bleach',
                'accent_color' => '#D4AF37',
                'description' => 'Brightening detan and bleach care. Verify individual brochure line alignment before billing.',
                'services' => [
                    ['name' => 'Underarms', 'gender' => 'women', 'base_price' => null, 'price_verified' => false, 'notes' => 'Brochure lists 200, 250, 300, 350, 500, 1500 — line alignment requires verification.'],
                    ['name' => 'Face and Neck', 'gender' => 'unisex', 'base_price' => null, 'price_verified' => false, 'notes' => 'Brochure lists 200, 250, 300, 350, 500, 1500 — line alignment requires verification.'],
                    ['name' => 'Full Arms', 'gender' => 'women', 'base_price' => null, 'price_verified' => false, 'notes' => 'Brochure lists 200, 250, 300, 350, 500, 1500 — line alignment requires verification.'],
                    ['name' => 'Full Leg', 'gender' => 'women', 'base_price' => null, 'price_verified' => false, 'notes' => 'Brochure lists 200, 250, 300, 350, 500, 1500 — line alignment requires verification.'],
                    ['name' => 'Full Front', 'gender' => 'women', 'base_price' => null, 'price_verified' => false, 'notes' => 'Brochure lists 200, 250, 300, 350, 500, 1500 — line alignment requires verification.'],
                    ['name' => 'Full Body', 'gender' => 'women', 'base_price' => null, 'price_verified' => false, 'notes' => 'Brochure lists 200, 250, 300, 350, 500, 1500 — line alignment requires verification.'],
                ],
            ],
            [
                'name' => 'Head Massage',
                'slug' => 'head-massage',
                'accent_color' => '#B8F52B',
                'description' => 'Stress-relieving scalp and head massage rituals.',
                'services' => [
                    ['name' => 'Menthol Chiller', 'gender' => 'unisex', 'base_price' => 250, 'price_verified' => true],
                    ['name' => 'Olive Bliss', 'gender' => 'unisex', 'base_price' => 300, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Reflexology',
                'slug' => 'reflexology',
                'accent_color' => '#24C8ED',
                'description' => 'Targeted 20-minute relaxation sessions for hands, feet, back, and neck.',
                'services' => [
                    ['name' => 'Hand Reflexology', 'gender' => 'unisex', 'base_price' => 200, 'duration' => 20, 'price_verified' => true],
                    ['name' => 'Feet Reflexology', 'gender' => 'unisex', 'base_price' => 250, 'duration' => 20, 'price_verified' => true],
                    ['name' => 'Back and Neck Reflexology', 'gender' => 'unisex', 'base_price' => 300, 'duration' => 20, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Pedicure',
                'slug' => 'pedicure',
                'accent_color' => '#D94B85',
                'description' => 'Soothing foot spa and pedicure treatments.',
                'services' => [
                    ['name' => 'Cocoa Butter Pedicure', 'gender' => 'unisex', 'base_price' => 400, 'price_verified' => true],
                    ['name' => 'Dead Sea Pedicure', 'gender' => 'unisex', 'base_price' => 550, 'price_verified' => true],
                    ['name' => 'Crystal Spa Pedicure', 'gender' => 'unisex', 'base_price' => 650, 'price_verified' => true],
                    ['name' => 'Ice Cream Pedicure', 'gender' => 'unisex', 'base_price' => 800, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Manicure',
                'slug' => 'manicure',
                'accent_color' => '#D94B85',
                'description' => 'Gentle hand care and manicure spa sessions.',
                'services' => [
                    ['name' => 'Cocoa Butter Manicure', 'gender' => 'unisex', 'base_price' => 350, 'price_verified' => true],
                    ['name' => 'Dead Sea Manicure', 'gender' => 'unisex', 'base_price' => 450, 'price_verified' => true],
                    ['name' => 'Crystal Spa Manicure', 'gender' => 'unisex', 'base_price' => 550, 'price_verified' => true],
                    ['name' => 'Ice Cream Manicure', 'gender' => 'unisex', 'base_price' => 650, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'RICA Waxing',
                'slug' => 'waxing',
                'accent_color' => '#D4AF37',
                'description' => 'Smooth, skin-friendly RICA waxing services.',
                'services' => [
                    ['name' => 'Underarms', 'gender' => 'women', 'base_price' => null, 'price_verified' => false, 'notes' => 'Unclear printed value in brochure — verification required.'],
                    ['name' => 'Half Arms', 'gender' => 'women', 'base_price' => 120, 'price_verified' => true],
                    ['name' => 'Half Leg', 'gender' => 'women', 'base_price' => 150, 'price_verified' => true],
                    ['name' => 'Full Arms', 'gender' => 'women', 'base_price' => 230, 'price_verified' => true],
                    ['name' => 'Full Leg', 'gender' => 'women', 'base_price' => 330, 'price_verified' => true],
                    ['name' => 'Full Front', 'gender' => 'women', 'base_price' => 350, 'price_verified' => true],
                    ['name' => 'Full Back', 'gender' => 'women', 'base_price' => 400, 'price_verified' => true],
                    ['name' => 'Full Body', 'gender' => 'women', 'base_price' => 1500, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Threading',
                'slug' => 'threading',
                'accent_color' => '#D94B85',
                'description' => 'Clean, gentle shaping for eyebrows and facial hair.',
                'services' => [
                    ['name' => 'Eyebrow', 'gender' => 'women', 'base_price' => 30, 'price_verified' => true],
                    ['name' => 'Chin', 'gender' => 'women', 'base_price' => 35, 'price_verified' => true],
                    ['name' => 'Upper Lip', 'gender' => 'women', 'base_price' => 30, 'price_verified' => true],
                    ['name' => 'Full Face', 'gender' => 'women', 'base_price' => 180, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Bridal Makeup',
                'slug' => 'bridal-makeup',
                'accent_color' => '#D94B85',
                'description' => 'Editorial bridal artistry, saree draping, hairdo, and party makeup.',
                'is_featured' => true,
                'services' => [
                    ['name' => 'Saree Draping', 'gender' => 'women', 'base_price' => 400, 'price_verified' => true],
                    ['name' => 'Hairdo', 'gender' => 'women', 'base_price' => 1500, 'price_verified' => true],
                    ['name' => 'Party Makeup', 'gender' => 'women', 'base_price' => 2000, 'price_verified' => true],
                    ['name' => 'Bridal Face Makeup', 'gender' => 'women', 'base_price' => 4999, 'price_verified' => true],
                    ['name' => 'Classic Makeup', 'gender' => 'women', 'base_price' => 5999, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Groom & Reception Makeup',
                'slug' => 'groom-makeup',
                'accent_color' => '#D4AF37',
                'description' => 'Reception, MAC, and HD makeup artistry for weddings and special events.',
                'is_featured' => true,
                'services' => [
                    ['name' => 'Reception Makeup', 'gender' => 'unspecified', 'base_price' => 7999, 'price_verified' => true, 'notes' => 'Brochure heading shows "BRIDAL MAKEUP / GROOM" — verify exact applicability.'],
                    ['name' => 'Reception Makeup (MAC)', 'gender' => 'unspecified', 'base_price' => 9999, 'price_verified' => true],
                    ['name' => 'Reception Makeup (HD)', 'gender' => 'unspecified', 'base_price' => 15000, 'price_verified' => true],
                ],
            ],
            [
                'name' => 'Peel Masks',
                'slug' => 'peel-masks',
                'accent_color' => '#8055FF',
                'description' => 'Brightening and revitalizing peel masks. Brochure prices require verification.',
                'services' => [
                    ['name' => 'Protein Mask HDD', 'gender' => 'unisex', 'base_price' => null, 'price_verified' => false, 'notes' => 'Glare obscures printed price in brochure — verification required.'],
                    ['name' => 'Whitening Mask', 'gender' => 'unisex', 'base_price' => null, 'price_verified' => false, 'notes' => 'Glare obscures printed price in brochure — verification required.'],
                    ['name' => 'Gold Mask', 'gender' => 'unisex', 'base_price' => null, 'price_verified' => false, 'notes' => 'Glare obscures printed price in brochure — verification required.'],
                ],
            ],
        ];

        foreach ($catalogue as $catOrder => $catData) {
            $category = ServiceCategory::updateOrCreate(
                ['slug' => $catData['slug']],
                [
                    'name' => $catData['name'],
                    'description' => $catData['description'],
                    'accent_color' => $catData['accent_color'] ?? '#D4AF37',
                    'is_featured' => $catData['is_featured'] ?? false,
                    'is_active' => true,
                    'is_published' => true,
                    'display_order' => $catOrder + 1,
                ]
            );

            foreach ($catData['services'] as $svcOrder => $svcData) {
                $slug = Str::slug($catData['slug'] . '-' . $svcData['name']);
                $service = Service::updateOrCreate(
                    ['slug' => $slug],
                    [
                        'category_id' => $category->id,
                        'name' => $svcData['name'],
                        'short_description' => $catData['description'],
                        'gender' => $svcData['gender'] ?? 'unisex',
                        'base_price' => $svcData['base_price'],
                        'duration_minutes' => $svcData['duration'] ?? null,
                        'is_featured' => ($svcOrder === 0) && ($catData['is_featured'] ?? false),
                        'is_active' => true,
                        'is_published' => $svcData['published'] ?? true,
                        'price_verified' => $svcData['price_verified'] ?? false,
                        'brochure_price_notes' => $svcData['notes'] ?? null,
                        'display_order' => $svcOrder + 1,
                    ]
                );

                if (!empty($svcData['variants'])) {
                    foreach ($svcData['variants'] as $vOrder => $variant) {
                        ServiceVariant::updateOrCreate(
                            [
                                'service_id' => $service->id,
                                'name' => $variant['name'],
                            ],
                            [
                                'hair_length' => $variant['hair_length'] ?? null,
                                'price' => $variant['price'],
                                'price_verified' => $variant['price_verified'] ?? false,
                                'is_active' => true,
                                'display_order' => $vOrder + 1,
                            ]
                        );
                    }
                }
            }
        }
    }
}
