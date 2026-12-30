<?php

namespace Database\Seeders;

use App\Models\BusinessSetting;
use App\Models\WebsiteContent;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            ['business_name', 'Nature Glow Family Salon', 'business', true],
            ['tagline', 'A Family Salon With a Natural Touch', 'business', true],
            ['city', 'Villupuram, Tamil Nadu, India', 'business', true],
            ['address', '', 'business', true], // Configurable; do not invent
            ['opening_hours', '', 'business', true], // Configurable; do not invent
            ['phone_primary', '+91 79044 17284', 'contact', true],
            ['phone_secondary', '+91 94877 14638', 'contact', true],
            ['whatsapp_number', '917904417284', 'contact', true],
            ['instagram_url', 'https://www.instagram.com/nature_glow_salon_villupuram/', 'contact', true],
            ['google_maps_url', '', 'contact', true],
            ['logo_url', '', 'branding', true],
            ['currency', 'INR', 'billing', true],
            ['timezone', 'Asia/Kolkata', 'billing', true],
            ['invoice_prefix', 'NG', 'billing', false],
            ['tax_enabled', '0', 'tax', true],
            ['tax_mode', 'exclusive', 'tax', true],
            ['tax_percent', '0', 'tax', true],
            ['gstin', '', 'tax', false],
            ['legal_name', 'Nature Glow Family Salon', 'tax', false],
            ['registered_address', '', 'tax', false],
            ['invoice_footer_message', 'Thank you for visiting Nature Glow Family Salon!', 'billing', false],
        ];

        foreach ($settings as [$key, $value, $group, $isPublic]) {
            BusinessSetting::updateOrCreate(
                ['key' => $key],
                ['value' => $value, 'group' => $group, 'is_public' => $isPublic]
            );
        }

        WebsiteContent::updateOrCreate(
            ['section_key' => 'hero'],
            [
                'title' => 'GOOD HAIR. GOOD MOOD.',
                'subtitle' => 'Your glow-up starts here.',
                'body' => 'A family salon with a natural touch — Villupuram, Tamil Nadu.',
                'cta_label' => 'Explore Services',
                'cta_url' => '/services',
                'is_active' => true,
            ]
        );

        WebsiteContent::updateOrCreate(
            ['section_key' => 'about'],
            [
                'title' => 'A Family Salon With a Natural Touch',
                'subtitle' => 'Villupuram, Tamil Nadu',
                'body' => 'Nature Glow Family Salon offers thoughtful grooming, hair care, skincare, bridal makeup, and relaxing wellness rituals for women, men, and families in a calm, welcoming space.',
                'cta_label' => 'Explore Our Services',
                'cta_url' => '/services',
                'is_active' => true,
            ]
        );

        WebsiteContent::updateOrCreate(
            ['section_key' => 'seo'],
            [
                'title' => 'Nature Glow Family Salon — Villupuram | Hair, Beauty & Bridal',
                'subtitle' => 'A Family Salon With a Natural Touch',
                'body' => 'Premium family and unisex salon in Villupuram offering haircuts, hair spa, hair treatments, facials, waxing, threading, men’s grooming, and bridal makeup.',
                'is_active' => true,
            ]
        );

        // Seed exact service catalogue from client brochure (NO fake invoices or customers)
        $this->call(ServiceCatalogueSeeder::class);
    }
}
