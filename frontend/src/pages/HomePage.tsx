import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Clock,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import { CinematicScrollCanvas } from '../animations/CinematicScrollCanvas';
import { ServiceExperienceDeck3D } from '../components/ServiceExperienceDeck3D';
import { useSalon } from '../store/SalonContext';
import { buildWhatsAppLink, formatINR } from '../services/api';
import { GalleryEntry } from '../types/salon';

gsap.registerPlugin(ScrollTrigger);

export const HomePage: React.FC = () => {
  const { settings, content, categories, services, combos, coupons, gallery, animations } = useSalon();
  const catalogueRef = useRef<HTMLDivElement | null>(null);
  const [lightbox, setLightbox] = useState<GalleryEntry | null>(null);

  const waUrl = buildWhatsAppLink(
    settings.whatsapp_number,
    `Hi ${settings.business_name}, I would like to enquire about booking a service.`
  );

  // Smooth scrolling via Lenis on desktop pointers only (keeps native touch scroll buttery on mobile)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return;

    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  const handleSkipAnimation = () => {
    catalogueRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const now = Date.now();
  const activeCombos = combos.filter((c) => {
    if (!c.is_active || !c.show_on_website) return false;
    if (c.starts_at && new Date(c.starts_at).getTime() > now) return false;
    if (c.expires_at && new Date(c.expires_at).getTime() < now) return false;
    return true;
  });

  const activeCoupons = coupons.filter((c) => {
    if (!c.is_active || !c.show_on_website) return false;
    if (c.starts_at && new Date(c.starts_at).getTime() > now) return false;
    if (c.expires_at && new Date(c.expires_at).getTime() < now) return false;
    return true;
  });

  const publishedGallery = gallery.filter((g) => g.is_published);

  // Compute starting verified price per category dynamically from live service state
  const getCategoryStartingPrice = (slug: string): number | null => {
    const prices = services
      .filter((s) => s.category_slug === slug && s.is_active && s.is_published && s.price_verified && s.base_price !== null)
      .map((s) => s.base_price as number);
    return prices.length ? Math.min(...prices) : null;
  };

  const bridalServices = services.filter(
    (s) => (s.category_slug === 'bridal-makeup' || s.category_slug === 'groom-makeup') && s.is_active && s.is_published
  );

  return (
    <div className="bg-white text-ink">
      {/* HERO + PINNED 3D SCROLL TRANSFORMATION JOURNEY */}
      <CinematicScrollCanvas
        sequences={animations}
        services={services}
        heroTitle={content.heroTitle}
        heroSubtitle={content.heroSubtitle}
        whatsappUrl={waUrl}
        onSkip={handleSkipAnimation}
      />

      {/* INTERACTIVE 3D SERVICE CATEGORY SHOWCASE */}
      <div ref={catalogueRef}>
        <ServiceExperienceDeck3D categories={categories} services={services} />
      </div>

      <div className="gold-rule max-w-5xl mx-auto" />

      {/* OFFERS & COMBOS */}
      <section id="offers" className="py-20 sm:py-24 bg-ivory">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <p className="text-xs uppercase tracking-[0.24em] text-accent-rose font-medium mb-2">
              Exclusive Savings
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-ink">
              Offers &amp; Salon Combos
            </h2>
          </div>

          {activeCombos.length === 0 && activeCoupons.length === 0 ? (
            <div className="max-w-xl mx-auto text-center bg-white border border-gold/25 p-8">
              <Sparkles className="w-6 h-6 text-gold mx-auto mb-3" />
              <p className="text-sm text-ink/70">
                Seasonal combos and exclusive coupon offers will appear here as soon as they are published from the Admin Dashboard.
              </p>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 bg-ink text-white text-xs uppercase tracking-[0.16em] hover:bg-gold-dark transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                Ask About Current Combos
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCombos.map((combo) => (
                <div key={combo.id} className="bg-white border border-gold/40 p-6 flex flex-col justify-between">
                  <div>
                    <span className="inline-block text-[10px] uppercase tracking-[0.2em] px-2.5 py-1 bg-gold/15 text-gold-dark font-semibold mb-3">
                      Combo Package
                    </span>
                    <h3 className="font-editorial text-2xl font-semibold text-ink">{combo.name}</h3>
                    {combo.description && <p className="mt-2 text-sm text-ink/65">{combo.description}</p>}
                  </div>
                  <div className="mt-6 pt-4 border-t border-ivory flex items-baseline justify-between">
                    <div>
                      <span className="text-lg font-semibold text-ink">{formatINR(combo.selling_price)}</span>
                      {combo.original_value > combo.selling_price && (
                        <span className="ml-2 text-xs line-through text-ink/45">
                          {formatINR(combo.original_value)}
                        </span>
                      )}
                    </div>
                    {combo.expires_at && (
                      <span className="text-[11px] text-accent-rose">
                        Ends {new Date(combo.expires_at).toLocaleDateString('en-IN')}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {activeCoupons.map((cp) => (
                <div key={cp.id} className="bg-ink text-white border border-gold p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-gold text-xs uppercase tracking-[0.2em] mb-2">
                      <Tag className="w-3.5 h-3.5" /> Coupon Code
                    </div>
                    <div className="font-mono text-2xl font-bold tracking-wider text-gold-champagne">
                      {cp.code}
                    </div>
                    <p className="mt-2 text-sm text-white/75">{cp.name}</p>
                  </div>
                  <div className="mt-5 text-xs text-white/60">
                    {cp.discount_type === 'percentage' ? `${cp.value}% OFF` : `${formatINR(cp.value)} OFF`}
                    {cp.min_bill_amount > 0 ? ` · Min bill ${formatINR(cp.min_bill_amount)}` : ''}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* BRIDAL & GROOM EDITORIAL SHOWCASE */}
      <section className="py-20 sm:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <p className="text-xs uppercase tracking-[0.24em] text-accent-rose font-medium mb-2">
              Weddings &amp; Celebrations
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-ink leading-tight">
              Bridal &amp; Groom Artistry
            </h2>
            <p className="mt-4 text-sm sm:text-base text-ink/70 leading-relaxed">
              Timeless makeup, saree draping, hair styling, and reception looks crafted for photos that look radiant in natural light and under celebration lamps.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/services?category=bridal-makeup"
                className="px-6 py-3 bg-ink text-white text-xs uppercase tracking-[0.18em] hover:bg-gold-dark transition-colors"
              >
                Explore Bridal Menu
              </Link>
              <a
                href={buildWhatsAppLink(settings.whatsapp_number, 'Hi Nature Glow, I would like to enquire about Bridal / Reception Makeup.')}
                target="_blank"
                rel="noreferrer"
                className="px-6 py-3 border border-gold text-ink text-xs uppercase tracking-[0.18em] hover:bg-gold/10 transition-colors"
              >
                Bridal Enquiry
              </a>
            </div>
          </div>

          <div className="lg:col-span-7 divide-y divide-gold/25 border-t border-b border-gold/25">
            {bridalServices.map((svc) => (
              <div key={svc.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <div className="font-medium text-ink">{svc.name}</div>
                  <div className="text-xs text-ink/55">{svc.category_name}</div>
                </div>
                <div className="font-semibold text-ink whitespace-nowrap">
                  {svc.price_verified ? formatINR(svc.base_price) : 'Price on Enquiry'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="about" className="py-20 sm:py-24 bg-ivory border-t border-gold/15">
        <div className="max-w-4xl mx-auto px-5 sm:px-6 text-center">
          <p className="text-xs uppercase tracking-[0.26em] text-gold-dark font-medium mb-3">
            About Nature Glow
          </p>
          <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-ink">
            {content.aboutTitle}
          </h2>
          <p className="mt-5 text-base sm:text-lg text-ink/75 leading-relaxed">
            {content.aboutBody}
          </p>
        </div>
      </section>

      {/* GALLERY (Only renders uploaded real salon photos) */}
      {publishedGallery.length > 0 && (
        <section id="gallery" className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
            <h2 className="font-editorial text-4xl font-semibold text-ink text-center mb-10">
              Salon Gallery
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {publishedGallery.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightbox(item)}
                  className="group relative aspect-square bg-ivory overflow-hidden border border-ink/10"
                >
                  <img
                    src={item.image_url}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CONTACT */}
      <section id="contact" className="py-20 sm:py-24 bg-white border-t border-gold/20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] text-gold-dark font-medium mb-2">
              Visit Us
            </p>
            <h2 className="font-editorial text-4xl sm:text-5xl font-semibold text-ink">
              {settings.business_name}
            </h2>
            <p className="mt-2 text-sm uppercase tracking-[0.2em] text-ink/60">{settings.tagline}</p>

            <div className="mt-8 space-y-5 text-sm text-ink/80">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-gold-dark shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-ink">Location</div>
                  <div>{settings.address || settings.city}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-gold-dark shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-ink">Phone</div>
                  <div className="flex flex-col gap-1 mt-0.5">
                    <a href={`tel:${settings.phone_primary.replace(/\s+/g, '')}`} className="hover:text-gold-dark">
                      {settings.phone_primary}
                    </a>
                    <a href={`tel:${settings.phone_secondary.replace(/\s+/g, '')}`} className="hover:text-gold-dark">
                      {settings.phone_secondary}
                    </a>
                  </div>
                </div>
              </div>
              {settings.opening_hours && (
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-gold-dark shrink-0 mt-0.5" />
                  <div>
                    <div className="font-medium text-ink">Opening Hours</div>
                    <div>{settings.opening_hours}</div>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-3">
                <Instagram className="w-5 h-5 text-gold-dark shrink-0 mt-0.5" />
                <div>
                  <div className="font-medium text-ink">Instagram</div>
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-gold-dark underline underline-offset-4"
                  >
                    @nature_glow_salon_villupuram
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-ivory border border-gold/30 p-8 space-y-4">
            <h3 className="font-editorial text-2xl font-semibold text-ink">Book or Enquire Instantly</h3>
            <p className="text-sm text-ink/70 leading-relaxed">
              Call us directly or message on WhatsApp for appointments, bridal consultations, or custom service packages.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <a
                href={`tel:${settings.phone_primary.replace(/\s+/g, '')}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-ink text-white text-xs uppercase tracking-[0.16em] hover:bg-gold-dark transition-colors"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </a>
              <a
                href={waUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3.5 border border-gold bg-white text-ink text-xs uppercase tracking-[0.16em] hover:bg-gold/10 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Us
              </a>
            </div>
            {settings.google_maps_url && (
              <a
                href={settings.google_maps_url}
                target="_blank"
                rel="noreferrer"
                className="block w-full text-center py-2.5 text-xs uppercase tracking-[0.16em] text-gold-dark hover:underline"
              >
                Open in Google Maps &rarr;
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Gallery Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[80] bg-black/85 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            aria-label="Close lightbox"
            className="absolute top-4 right-4 text-white p-2 border border-white/30"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="max-w-4xl max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
            <img src={lightbox.image_url} alt={lightbox.title} className="max-h-[75vh] mx-auto object-contain" />
            <div className="mt-3 text-center text-white">
              <div className="font-editorial text-xl">{lightbox.title}</div>
              {lightbox.caption && <div className="text-xs text-white/70 mt-1">{lightbox.caption}</div>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
