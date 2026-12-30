import { BusinessSettings, ServiceCategory, ServiceItem, WebsiteContentState } from '../types/salon';

export const DEFAULT_SETTINGS: BusinessSettings = {
  business_name: 'Nature Glow Family Salon',
  tagline: 'A Family Salon With a Natural Touch',
  city: 'Villupuram, Tamil Nadu, India',
  address: '',
  opening_hours: '',
  phone_primary: '+91 79044 17284',
  phone_secondary: '+91 94877 14638',
  whatsapp_number: '917904417284',
  instagram_url: 'https://www.instagram.com/nature_glow_salon_villupuram/',
  google_maps_url: '',
  logo_url: '',
  invoice_prefix: 'NG',
  tax_enabled: false,
  tax_mode: 'exclusive',
  tax_percent: 0,
  gstin: '',
  legal_name: 'Nature Glow Family Salon',
  registered_address: '',
  invoice_footer_message: 'Thank you for visiting Nature Glow Family Salon!',
};

export const DEFAULT_CONTENT: WebsiteContentState = {
  heroTitle: 'GOOD HAIR. GOOD MOOD.',
  heroSubtitle: 'Your glow-up starts here.',
  heroBody: 'A family salon with a natural touch — Villupuram, Tamil Nadu.',
  aboutTitle: 'A Family Salon With a Natural Touch',
  aboutBody:
    'Nature Glow Family Salon brings together hair care, grooming, skincare, bridal artistry, and relaxing wellness rituals for women, men, and families in Villupuram.',
  seoTitle: 'Nature Glow Family Salon — Villupuram',
  seoDescription: 'Family and unisex salon in Villupuram offering haircuts, hair spa, facials, waxing, threading, men’s grooming, and bridal makeup.',
};

interface RawCat {
  slug: string;
  name: string;
  accent: string;
  desc: string;
  featured?: boolean;
  items: Array<{
    name: string;
    gender: 'men' | 'women' | 'unisex' | 'unspecified';
    price: number | null;
    verified: boolean;
    published?: boolean;
    duration?: number;
    notes?: string;
    variants?: Array<{ name: string; len?: string; price: number | null; verified: boolean }>;
  }>;
}

const RAW_BROCHURE: RawCat[] = [
  {
    slug: 'haircut',
    name: 'Haircuts & Styling',
    accent: '#D4AF37',
    desc: 'Precision haircuts, straight cuts, U-cuts, and modern styling tailored to your look.',
    featured: true,
    items: [
      { name: 'Basic Haircut (Straight Cut / U Cut)', gender: 'women', price: 200, verified: true },
      { name: 'Advanced Haircut', gender: 'women', price: 600, verified: true },
    ],
  },
  {
    slug: 'mens-grooming',
    name: "Men's Grooming",
    accent: '#B8F52B',
    desc: 'Draft men’s grooming catalogue — publish after setting verified prices in Admin.',
    featured: true,
    items: [
      { name: "Men's Haircut", gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
      { name: 'Beard Trim', gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
      { name: 'Shaving', gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
      { name: 'Hair Styling', gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
      { name: 'Hair Wash', gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
      { name: "Men's Facial", gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
      { name: "Men's Head Massage", gender: 'men', price: null, verified: false, published: false, notes: 'Pending admin price verification.' },
    ],
  },
  {
    slug: 'hair-colour',
    name: 'Hair Colour',
    accent: '#D94B85',
    desc: 'Root touch-ups, ammonia-free options, and global hair colour across hair lengths.',
    featured: true,
    items: [
      { name: 'Root Touch Up', gender: 'unisex', price: 550, verified: true },
      { name: 'Ammonia-Free Root Touch Up', gender: 'unisex', price: 700, verified: true },
      {
        name: 'Global Colour',
        gender: 'unisex',
        price: 900,
        verified: true,
        variants: [
          { name: 'Small', len: 'S', price: 900, verified: true },
          { name: 'Medium', len: 'M', price: 1200, verified: true },
          { name: 'Large', len: 'L', price: 1500, verified: true },
        ],
      },
      {
        name: 'Global Fashion Colour',
        gender: 'unisex',
        price: null,
        verified: false,
        notes: 'Brochure lists [S,M,L] — price verification required.',
        variants: [
          { name: 'Small', len: 'S', price: null, verified: false },
          { name: 'Medium', len: 'M', price: null, verified: false },
          { name: 'Large', len: 'L', price: null, verified: false },
        ],
      },
      {
        name: 'Global Ammonia-Free Colour',
        gender: 'unisex',
        price: 1500,
        verified: true,
        variants: [
          { name: 'Small', len: 'S', price: 1500, verified: true },
          { name: 'Medium', len: 'M', price: 1700, verified: true },
          { name: 'Large', len: 'L', price: 1900, verified: true },
        ],
      },
    ],
  },
  {
    slug: 'hair-spa',
    name: 'Hair Spa',
    accent: '#24C8ED',
    desc: 'Nourishing spa treatments for colour care, frizz control, repair, and scalp wellness.',
    featured: true,
    items: [
      { name: 'Colour Save Hair Spa', gender: 'unisex', price: 750, verified: true },
      { name: 'Frizz Ease Hair Spa', gender: 'unisex', price: 850, verified: true },
      { name: 'Repair and Rejuvenate', gender: 'unisex', price: 900, verified: true },
      { name: 'Anti-Hair Fall Treatment', gender: 'unisex', price: 1000, verified: true },
      { name: 'Anti-Dandruff Treatment', gender: 'unisex', price: 1000, verified: true },
    ],
  },
  {
    slug: 'hair-treatments',
    name: 'Hair Treatments',
    accent: '#D4AF37',
    desc: 'Smoothening, straightening, keratin, and hair botox therapies.',
    featured: true,
    items: [
      {
        name: 'Smoothening',
        gender: 'unisex',
        price: 3999,
        verified: true,
        variants: [
          { name: 'Medium', len: 'M', price: 3999, verified: true },
          { name: 'Large', len: 'L', price: 4999, verified: true },
        ],
      },
      {
        name: 'Straightening',
        gender: 'unisex',
        price: 3999,
        verified: true,
        variants: [
          { name: 'Medium', len: 'M', price: 3999, verified: true },
          { name: 'Large', len: 'L', price: 4999, verified: true },
        ],
      },
      {
        name: 'Keratin',
        gender: 'unisex',
        price: 3999,
        verified: true,
        variants: [
          { name: 'Medium', len: 'M', price: 3999, verified: true },
          { name: 'Large', len: 'L', price: 4999, verified: true },
        ],
      },
      {
        name: 'Hair Botox',
        gender: 'unisex',
        price: 3999,
        verified: true,
        variants: [
          { name: 'Medium', len: 'M', price: 3999, verified: true },
          { name: 'Large', len: 'L', price: 4999, verified: true },
        ],
      },
    ],
  },
  {
    slug: 'hair-wash-and-blow-dry',
    name: 'Hair Wash & Blow Dry',
    accent: '#24C8ED',
    desc: 'Conditioning wash, blast dry, and smooth blow-dry styling.',
    items: [
      { name: 'Shampoo, Conditioning & Blast Dry', gender: 'unisex', price: 200, verified: true },
      { name: 'Blow Dry (Medium / Long)', gender: 'women', price: null, verified: false, notes: 'Brochure shows 450/400 — verification required.' },
      { name: 'Advanced Blow Dry (Medium / Long)', gender: 'women', price: null, verified: false, notes: 'Brochure shows misprinted value — verification required.' },
    ],
  },
  {
    slug: 'facial',
    name: 'Facial & Skincare',
    accent: '#8055FF',
    desc: 'Aroma, chocolate, platinum, gold, oxygen, hydra, and bridal glow facials.',
    featured: true,
    items: [
      { name: 'Aroma Facial', gender: 'unisex', price: 750, verified: true },
      { name: 'Chocolate Facial', gender: 'unisex', price: 750, verified: true },
      { name: 'Skin Lightening Facial', gender: 'unisex', price: 1200, verified: true },
      { name: '21 Karat Gold Facial', gender: 'unisex', price: null, verified: false, notes: 'Missing price in brochure.' },
      { name: 'Natural Brightening Facial', gender: 'unisex', price: 1300, verified: true },
      { name: 'Sensi Glow', gender: 'unisex', price: 1500, verified: true },
      { name: 'Platinum Facial', gender: 'unisex', price: 1700, verified: true },
      { name: 'Advanced Skin Lightening', gender: 'unisex', price: 1800, verified: true },
      { name: 'Advanced 24 Karat Gold Facial', gender: 'unisex', price: 2500, verified: true },
      { name: 'Oxygen Facial', gender: 'unisex', price: 3000, verified: true },
      { name: 'Hydra Facial', gender: 'unisex', price: 3500, verified: true },
      { name: 'Advanced Bridal Glow', gender: 'women', price: 4000, verified: true },
    ],
  },
  {
    slug: 'clean-up',
    name: 'Clean Up',
    accent: '#8055FF',
    desc: 'Refreshing skin clean-ups and targeted under-eye treatments.',
    items: [
      { name: 'Aroma Clean Up', gender: 'unisex', price: 400, verified: true },
      { name: 'Platinum Glow', gender: 'unisex', price: 450, verified: true },
      { name: 'Skin Lightening', gender: 'unisex', price: 550, verified: true },
      { name: 'Advanced Under-Eye Treatment', gender: 'unisex', price: 650, verified: true },
    ],
  },
  {
    slug: 'detan-and-bleach',
    name: 'Detan & Bleach',
    accent: '#D4AF37',
    desc: 'Brochure lists 200, 250, 300, 350, 500, 1500 — verify alignment before billing.',
    items: [
      { name: 'Underarms', gender: 'women', price: null, verified: false, notes: 'Verify alignment against printed brochure.' },
      { name: 'Face and Neck', gender: 'unisex', price: null, verified: false, notes: 'Verify alignment against printed brochure.' },
      { name: 'Full Arms', gender: 'women', price: null, verified: false, notes: 'Verify alignment against printed brochure.' },
      { name: 'Full Leg', gender: 'women', price: null, verified: false, notes: 'Verify alignment against printed brochure.' },
      { name: 'Full Front', gender: 'women', price: null, verified: false, notes: 'Verify alignment against printed brochure.' },
      { name: 'Full Body', gender: 'women', price: null, verified: false, notes: 'Verify alignment against printed brochure.' },
    ],
  },
  {
    slug: 'head-massage',
    name: 'Head Massage',
    accent: '#B8F52B',
    desc: 'Cooling menthol and nourishing olive scalp massages.',
    items: [
      { name: 'Menthol Chiller', gender: 'unisex', price: 250, verified: true },
      { name: 'Olive Bliss', gender: 'unisex', price: 300, verified: true },
    ],
  },
  {
    slug: 'reflexology',
    name: 'Reflexology',
    accent: '#24C8ED',
    desc: 'Focused 20-minute relaxation sessions for hands, feet, back, and neck.',
    items: [
      { name: 'Hand Reflexology', gender: 'unisex', price: 200, verified: true, duration: 20 },
      { name: 'Feet Reflexology', gender: 'unisex', price: 250, verified: true, duration: 20 },
      { name: 'Back and Neck Reflexology', gender: 'unisex', price: 300, verified: true, duration: 20 },
    ],
  },
  {
    slug: 'pedicure',
    name: 'Pedicure',
    accent: '#D94B85',
    desc: 'Soothing spa pedicures for soft, refreshed feet.',
    items: [
      { name: 'Cocoa Butter Pedicure', gender: 'unisex', price: 400, verified: true },
      { name: 'Dead Sea Pedicure', gender: 'unisex', price: 550, verified: true },
      { name: 'Crystal Spa Pedicure', gender: 'unisex', price: 650, verified: true },
      { name: 'Ice Cream Pedicure', gender: 'unisex', price: 800, verified: true },
    ],
  },
  {
    slug: 'manicure',
    name: 'Manicure',
    accent: '#D94B85',
    desc: 'Gentle hand care and manicure spa sessions.',
    items: [
      { name: 'Cocoa Butter Manicure', gender: 'unisex', price: 350, verified: true },
      { name: 'Dead Sea Manicure', gender: 'unisex', price: 450, verified: true },
      { name: 'Crystal Spa Manicure', gender: 'unisex', price: 550, verified: true },
      { name: 'Ice Cream Manicure', gender: 'unisex', price: 650, verified: true },
    ],
  },
  {
    slug: 'waxing',
    name: 'RICA Waxing',
    accent: '#D4AF37',
    desc: 'Smooth, skin-friendly RICA waxing care.',
    items: [
      { name: 'Underarms', gender: 'women', price: null, verified: false, notes: 'Unclear printed value in brochure.' },
      { name: 'Half Arms', gender: 'women', price: 120, verified: true },
      { name: 'Half Leg', gender: 'women', price: 150, verified: true },
      { name: 'Full Arms', gender: 'women', price: 230, verified: true },
      { name: 'Full Leg', gender: 'women', price: 330, verified: true },
      { name: 'Full Front', gender: 'women', price: 350, verified: true },
      { name: 'Full Back', gender: 'women', price: 400, verified: true },
      { name: 'Full Body', gender: 'women', price: 1500, verified: true },
    ],
  },
  {
    slug: 'threading',
    name: 'Threading',
    accent: '#D94B85',
    desc: 'Clean, precise shaping for brows and facial hair.',
    items: [
      { name: 'Eyebrow', gender: 'women', price: 30, verified: true },
      { name: 'Chin', gender: 'women', price: 35, verified: true },
      { name: 'Upper Lip', gender: 'women', price: 30, verified: true },
      { name: 'Full Face', gender: 'women', price: 180, verified: true },
    ],
  },
  {
    slug: 'bridal-makeup',
    name: 'Bridal Makeup',
    accent: '#D94B85',
    desc: 'Saree draping, hairdo, party makeup, and timeless bridal artistry.',
    featured: true,
    items: [
      { name: 'Saree Draping', gender: 'women', price: 400, verified: true },
      { name: 'Hairdo', gender: 'women', price: 1500, verified: true },
      { name: 'Party Makeup', gender: 'women', price: 2000, verified: true },
      { name: 'Bridal Face Makeup', gender: 'women', price: 4999, verified: true },
      { name: 'Classic Makeup', gender: 'women', price: 5999, verified: true },
    ],
  },
  {
    slug: 'groom-makeup',
    name: 'Groom & Reception Makeup',
    accent: '#D4AF37',
    desc: 'Reception, MAC, and HD makeup artistry for weddings and receptions.',
    featured: true,
    items: [
      { name: 'Reception Makeup', gender: 'unspecified', price: 7999, verified: true },
      { name: 'Reception Makeup (MAC)', gender: 'unspecified', price: 9999, verified: true },
      { name: 'Reception Makeup (HD)', gender: 'unspecified', price: 15000, verified: true },
    ],
  },
  {
    slug: 'peel-masks',
    name: 'Peel Masks',
    accent: '#8055FF',
    desc: 'Revitalizing peel masks — prices require verification.',
    items: [
      { name: 'Protein Mask HDD', gender: 'unisex', price: null, verified: false, notes: 'Glare obscured printed price.' },
      { name: 'Whitening Mask', gender: 'unisex', price: null, verified: false, notes: 'Glare obscured printed price.' },
      { name: 'Gold Mask', gender: 'unisex', price: null, verified: false, notes: 'Glare obscured printed price.' },
    ],
  },
];

let svcId = 1;
let varId = 1;

export const INITIAL_CATEGORIES: ServiceCategory[] = RAW_BROCHURE.map((cat, idx) => {
  const verifiedPrices = cat.items
    .filter((i) => i.verified && i.price !== null && i.published !== false)
    .map((i) => i.price as number);
  return {
    id: idx + 1,
    name: cat.name,
    slug: cat.slug,
    description: cat.desc,
    accent_color: cat.accent,
    is_featured: Boolean(cat.featured),
    service_count: cat.items.filter((i) => i.published !== false).length,
    starting_price: verifiedPrices.length ? Math.min(...verifiedPrices) : null,
  };
});

export const INITIAL_SERVICES: ServiceItem[] = RAW_BROCHURE.flatMap((cat, catIdx) =>
  cat.items.map((item) => {
    const id = svcId++;
    return {
      id,
      category_id: catIdx + 1,
      category_slug: cat.slug,
      category_name: cat.name,
      name: item.name,
      slug: `${cat.slug}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      short_description: cat.desc,
      gender: item.gender,
      base_price: item.price,
      duration_minutes: item.duration ?? null,
      is_featured: Boolean(cat.featured && item.verified),
      is_active: true,
      is_published: item.published ?? true,
      price_verified: item.verified,
      brochure_price_notes: item.notes ?? null,
      variants: item.variants?.map((v) => ({
        id: varId++,
        name: v.name,
        hair_length: v.len ?? null,
        price: v.price,
        price_verified: v.verified,
        is_active: true,
      })),
    };
  })
);
