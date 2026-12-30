import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { ServiceCategory, ServiceItem } from '../types/salon';
import { formatINR } from '../services/api';

gsap.registerPlugin(ScrollTrigger);

interface Props {
  categories: ServiceCategory[];
  services: ServiceItem[];
}

// Rich luxury accents harmonized with the black-white-gold salon brand
const RICH_ACCENTS = [
  '#9A6F0A', // Burnished Gold
  '#BE123C', // Crimson Rose
  '#6D28D9', // Royal Amethyst
  '#0E7490', // Deep Salon Teal
  '#9D174D', // Royal Berry
  '#15803D', // Botanical Green
  '#9A3412', // Copper Espresso
];

interface CardProps {
  cat: ServiceCategory;
  index: number;
  startPrice: number | null;
  svcCount: number;
  accent: string;
}

const ExperienceCard3D: React.FC<CardProps> = ({ cat, index, startPrice, svcCount, accent }) => {
  const cardRef = useRef<HTMLAnchorElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width; // 0..1
    const py = (e.clientY - rect.top) / rect.height; // 0..1
    const rotY = (px - 0.5) * 16; // -8..+8 deg
    const rotX = (0.5 - py) * 14; // -7..+7 deg

    el.style.transform = `perspective(1100px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-6px)`;
    if (glareRef.current) {
      glareRef.current.style.opacity = '1';
      glareRef.current.style.background = `radial-gradient(360px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, ${accent}28, transparent 62%)`;
    }
  };

  const handleLeave = () => {
    setHovered(false);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(1100px) rotateX(0deg) rotateY(0deg) translateY(0px)';
    }
    if (glareRef.current) {
      glareRef.current.style.opacity = '0';
    }
  };

  return (
    <Link
      ref={cardRef}
      to={`/services?category=${cat.slug}`}
      onMouseEnter={() => setHovered(true)}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      style={{
        transformStyle: 'preserve-3d',
        transition: hovered ? 'box-shadow 0.25s ease, border-color 0.25s ease' : 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s ease, border-color 0.3s ease',
      }}
      className="exp-card-3d group relative overflow-hidden bg-white border border-ink/10 hover:border-gold p-3.5 sm:p-6 lg:p-7 flex flex-col justify-between min-h-[190px] sm:min-h-[250px] shadow-[0_6px_28px_-14px_rgba(17,17,17,0.12)] hover:shadow-[0_26px_54px_-18px_rgba(17,17,17,0.22)] will-change-transform"
    >
      {/* Dynamic cursor-tracked specular sheen */}
      <div
        ref={glareRef}
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 z-0"
      />

      {/* Animated top accent ribbon */}
      <div
        className="absolute top-0 left-0 right-0 h-[3px] origin-left scale-x-[0.22] group-hover:scale-x-100 transition-transform duration-500 ease-out"
        style={{ backgroundColor: accent }}
      />

      {/* Giant layered 3D index watermark */}
      <span
        aria-hidden="true"
        style={{
          transform: hovered ? 'translate3d(-6px, -4px, 10px)' : 'translate3d(0, 0, 0)',
          color: hovered ? `${accent}1A` : 'rgba(17,17,17,0.045)',
        }}
        className="pointer-events-none select-none absolute -top-1 right-2 sm:-top-2 sm:right-4 font-editorial text-[56px] sm:text-[96px] lg:text-[112px] font-bold leading-none transition-all duration-500 ease-out z-0"
      >
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Top content layer floating in Z-depth */}
      <div
        style={{ transform: hovered ? 'translateZ(26px)' : 'translateZ(0)' }}
        className="relative z-10 transition-transform duration-500 ease-out"
      >
        <div className="flex items-center justify-between gap-2 mb-4">
          <span
            className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] font-bold"
            style={{ color: accent }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
            {svcCount > 0 ? `${svcCount} Service${svcCount === 1 ? '' : 's'}` : 'Coming Soon'}
          </span>
          <ArrowUpRight
            className="w-4 h-4 opacity-30 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-300"
            style={{ color: accent }}
          />
        </div>

        <h3 className="font-editorial text-xl sm:text-3xl lg:text-[32px] font-semibold text-ink leading-[1.08] tracking-tight group-hover:translate-x-0.5 transition-transform duration-300">
          {cat.name}
        </h3>
        <p className="mt-1.5 sm:mt-2.5 text-[11px] sm:text-sm text-ink/65 leading-relaxed line-clamp-2 max-w-[95%]">
          {cat.description}
        </p>
      </div>

      {/* Bottom bar floating slightly higher in Z-depth */}
      <div
        style={{ transform: hovered ? 'translateZ(34px)' : 'translateZ(0)' }}
        className="relative z-10 mt-4 sm:mt-7 pt-3 sm:pt-4 border-t border-ink/10 group-hover:border-gold/40 flex items-center justify-between gap-2 transition-all duration-500 ease-out"
      >
        <div>
          <span className="block text-[8px] sm:text-[9px] uppercase tracking-[0.18em] sm:tracking-[0.22em] text-ink/45">
            {startPrice !== null ? 'From' : 'Pricing'}
          </span>
          <span className="text-sm sm:text-base font-bold text-ink tabular-nums">
            {startPrice !== null ? formatINR(startPrice) : 'Enquire'}
          </span>
        </div>

        <span
          className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.16em] font-bold transition-all duration-300 bg-ivory text-ink group-hover:text-white shrink-0"
          style={hovered ? { backgroundColor: accent, color: '#FFFFFF' } : undefined}
        >
          <span className="hidden sm:inline">Explore</span>
          <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </Link>
  );
};

type GroupFilter = 'all' | 'hair' | 'skin' | 'bridal';

const GROUP_MATCH: Record<GroupFilter, string[] | null> = {
  all: null,
  hair: ['haircut', 'mens-grooming', 'hair-colour', 'hair-spa', 'hair-treatments', 'hair-wash-and-blow-dry'],
  skin: ['facial', 'clean-up', 'detan-and-bleach', 'head-massage', 'reflexology', 'pedicure', 'manicure', 'waxing', 'threading', 'peel-masks'],
  bridal: ['bridal-makeup', 'groom-makeup'],
};

export const ServiceExperienceDeck3D: React.FC<Props> = ({ categories, services }) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const [group, setGroup] = useState<GroupFilter>('all');

  const filtered = useMemo(() => {
    const allowed = GROUP_MATCH[group];
    if (!allowed) return categories;
    return categories.filter((c) => allowed.includes(c.slug));
  }, [categories, group]);

  // 3D Scroll-triggered staggered entrance for cards
  useEffect(() => {
    if (!gridRef.current) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const cards = gsap.utils.toArray<HTMLElement>('.exp-card-3d');
      gsap.fromTo(
        cards,
        { opacity: 0, y: 48, rotateX: 16, transformPerspective: 1000 },
        {
          opacity: 1,
          y: 0,
          rotateX: 0,
          duration: 0.72,
          stagger: 0.055,
          ease: 'power3.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [group]);

  const getStartingPrice = (slug: string): number | null => {
    const prices = services
      .filter((s) => s.category_slug === slug && s.is_active && s.is_published && s.price_verified && s.base_price !== null)
      .map((s) => s.base_price as number);
    return prices.length ? Math.min(...prices) : null;
  };

  const getCount = (slug: string): number =>
    services.filter((s) => s.category_slug === slug && s.is_active && s.is_published).length;

  return (
    <section
      ref={sectionRef}
      id="services"
      className="relative py-20 sm:py-28 bg-ivory overflow-hidden"
    >
      {/* Subtle luxury background radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -right-24 w-96 h-96 rounded-full opacity-25 blur-3xl"
        style={{ background: 'radial-gradient(circle, #D4AF37 0%, transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-96 h-96 rounded-full opacity-15 blur-3xl"
        style={{ background: 'radial-gradient(circle, #BE123C 0%, transparent 70%)' }}
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.26em] text-gold-dark font-bold mb-2">
              <Sparkles className="w-3.5 h-3.5" /> Interactive 3D Service Menu
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl font-semibold text-ink tracking-tight leading-[1.02]">
              Curated Salon <em className="italic font-medium text-gold-dark">Experiences</em>
            </h2>
          </div>

          <Link
            to="/services"
            className="group inline-flex items-center gap-2 px-6 py-3 rounded-full bg-ink text-white text-xs uppercase tracking-[0.18em] font-bold hover:bg-gold-dark transition-colors self-start lg:self-auto"
          >
            Full Searchable Menu
            <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>

        {/* Category Group Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mb-10">
          {(
            [
              ['all', 'All Experiences'],
              ['hair', 'Hair & Grooming'],
              ['skin', 'Skin, Spa & Care'],
              ['bridal', 'Bridal & Groom'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setGroup(id)}
              className={`px-4 py-2 rounded-full text-xs uppercase tracking-[0.16em] font-semibold transition-all duration-300 border ${
                group === id
                  ? 'bg-ink text-white border-ink shadow-md scale-[1.03]'
                  : 'bg-white text-ink/70 border-ink/15 hover:border-gold hover:text-ink'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* 3D Interactive Grid — 2 columns on mobile, 3 columns on desktop */}
        <div ref={gridRef} className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6">
          {filtered.map((cat, idx) => (
            <ExperienceCard3D
              key={cat.id}
              cat={cat}
              index={idx}
              startPrice={getStartingPrice(cat.slug)}
              svcCount={getCount(cat.slug)}
              accent={RICH_ACCENTS[idx % RICH_ACCENTS.length]}
            />
          ))}
        </div>
      </div>
    </section>
  );
};
