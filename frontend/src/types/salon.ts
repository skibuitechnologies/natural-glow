export type Gender = 'men' | 'women' | 'unisex' | 'unspecified';

export interface ServiceVariant {
  id: number;
  name: string;
  hair_length?: string | null;
  price: number | null;
  duration_minutes?: number | null;
  price_verified: boolean;
  is_active: boolean;
}

export interface ServiceItem {
  id: number;
  category_id: number;
  category_slug: string;
  category_name: string;
  name: string;
  slug: string;
  short_description?: string | null;
  description?: string | null;
  gender: Gender;
  base_price: number | null;
  duration_minutes?: number | null;
  thumbnail_url?: string | null;
  is_featured: boolean;
  is_active: boolean;
  is_published: boolean;
  price_verified: boolean;
  brochure_price_notes?: string | null;
  variants?: ServiceVariant[];
}

export interface ServiceCategory {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  accent_color: string;
  image_url?: string | null;
  is_featured: boolean;
  service_count: number;
  starting_price: number | null;
}

export interface AnimationScene {
  id: string;
  eyebrow?: string;
  title: string;
  description: string;
  startFrame: number;
  endFrame: number;
  serviceCategorySlug: string | null;
  accentColor: string;
  ctaLabel: string;
  ctaHref: string;
  align: 'left' | 'right' | 'center';
}

export interface AnimationSequence {
  id: string;
  label: string;
  assetPath: string;
  posterPath: string;
  frames: string[];
  frameCount: number;
  originalResolution: { width: number; height: number };
  optimizedResolution: { width: number; height: number };
  aspectRatio: number;
  sourceFps: number;
  estimatedDurationSeconds: number;
  totalSizeMB: number;
  hardCutFrames?: number[];
  isMobileVariant: boolean;
  scenes: AnimationScene[];
}

export interface AnimationManifest {
  version: number;
  generatedAt: string;
  totalFrames: number;
  totalSizeMB: number;
  defaultFps: number;
  estimatedTotalDurationSeconds: number;
  mobileSequenceAvailable: boolean;
  sequences: AnimationSequence[];
}

export interface ComboOffer {
  id: number;
  name: string;
  description?: string;
  original_value: number;
  selling_price: number;
  starts_at?: string | null;
  expires_at?: string | null;
  is_active: boolean;
  show_on_website: boolean;
  available_in_pos: boolean;
  items: { service_name: string; variant_name?: string; qty: number }[];
}

export interface CouponOffer {
  id: number;
  code: string;
  name: string;
  description?: string;
  discount_type: 'percentage' | 'fixed';
  value: number;
  min_bill_amount: number;
  max_discount_amount?: number | null;
  starts_at?: string | null;
  expires_at?: string | null;
  usage_limit?: number | null;
  used_count: number;
  is_active: boolean;
  show_on_website: boolean;
}

export interface PromotionalPoster {
  id: number;
  title: string;
  description?: string;
  image_url: string;
  mobile_image_url?: string | null;
  button_text?: string;
  button_url?: string;
  starts_at?: string | null;
  expires_at?: string | null;
  is_active: boolean;
  priority: number;
  popup_frequency: 'every_visit' | 'once_per_session' | 'once_per_day';
  delay_ms: number;
}

export interface GalleryEntry {
  id: number;
  title: string;
  category: string;
  caption?: string;
  image_url: string;
  is_featured: boolean;
  is_published: boolean;
}

export interface InvoiceItemRecord {
  id?: number;
  item_type: 'service' | 'combo';
  service_id?: number | null;
  service_variant_id?: number | null;
  combo_id?: number | null;
  name_snapshot: string;
  variant_snapshot?: string | null;
  category_snapshot?: string | null;
  quantity: number;
  unit_price: number;
  line_total: number;
}

export interface InvoiceRecord {
  id: number;
  invoice_number: string;
  idempotency_key?: string;
  customer_name_snapshot?: string | null;
  customer_phone_snapshot?: string | null;
  status: 'completed' | 'voided' | 'refunded' | 'partially_refunded';
  subtotal: number;
  discount_total: number;
  manual_discount_amount: number;
  coupon_code_snapshot?: string | null;
  coupon_discount_amount: number;
  tax_enabled: boolean;
  tax_mode: 'exclusive' | 'inclusive';
  tax_rate: number;
  tax_amount: number;
  grand_total: number;
  amount_received: number;
  change_returned: number;
  refunded_amount: number;
  payment_method: 'cash' | 'upi' | 'card' | 'mixed' | 'other';
  notes?: string | null;
  void_reason?: string | null;
  billed_at: string;
  items: InvoiceItemRecord[];
}

export interface CustomerRecord {
  id: number;
  name?: string | null;
  phone: string;
  notes?: string | null;
  visit_count: number;
  total_spent: number;
  last_visit_at?: string | null;
}

export interface PrinterDevice {
  id: number;
  name: string;
  connection_type: 'usb_spooler' | 'escpos_usb' | 'lan_wifi';
  windows_printer_name?: string;
  ip_address?: string;
  port: number;
  paper_width: '58mm' | '80mm' | 'a4';
  auto_cut: boolean;
  is_default: boolean;
  is_active: boolean;
  status: 'online' | 'offline' | 'error';
  last_seen_at?: string | null;
}

export interface BusinessSettings {
  business_name: string;
  tagline: string;
  city: string;
  address: string;
  opening_hours: string;
  phone_primary: string;
  phone_secondary: string;
  whatsapp_number: string;
  instagram_url: string;
  google_maps_url: string;
  logo_url: string;
  invoice_prefix: string;
  tax_enabled: boolean;
  tax_mode: 'exclusive' | 'inclusive';
  tax_percent: number;
  gstin: string;
  legal_name: string;
  registered_address: string;
  invoice_footer_message: string;
}

export interface WebsiteContentState {
  heroTitle: string;
  heroSubtitle: string;
  heroBody: string;
  aboutTitle: string;
  aboutBody: string;
  seoTitle: string;
  seoDescription: string;
}
