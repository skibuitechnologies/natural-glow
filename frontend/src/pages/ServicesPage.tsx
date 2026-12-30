import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageCircle, Search } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { buildWhatsAppLink, formatINR } from '../services/api';

export const ServicesPage: React.FC = () => {
  const { settings, categories, services } = useSalon();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'default' | 'price_asc' | 'price_desc' | 'name'>('default');

  const activeCategory = params.get('category') || 'all';
  const activeGender = params.get('gender') || 'all';

  const setFilter = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete(key);
    else next.set(key, value);
    setParams(next);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = services.filter((s) => {
      if (!s.is_active || !s.is_published) return false;
      if (activeCategory !== 'all' && s.category_slug !== activeCategory) return false;
      if (activeGender !== 'all' && s.gender !== activeGender && s.gender !== 'unisex') return false;
      if (q && !s.name.toLowerCase().includes(q) && !s.category_name.toLowerCase().includes(q)) return false;
      return true;
    });

    if (sort === 'price_asc') {
      return [...list].sort((a, b) => (a.base_price ?? 999999) - (b.base_price ?? 999999));
    }
    if (sort === 'price_desc') {
      return [...list].sort((a, b) => (b.base_price ?? -1) - (a.base_price ?? -1));
    }
    if (sort === 'name') {
      return [...list].sort((a, b) => a.name.localeCompare(b.name));
    }
    return list;
  }, [services, query, activeCategory, activeGender, sort]);

  return (
    <div className="pt-24 pb-20 min-h-screen bg-ivory">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.24em] text-gold-dark font-medium mb-2">
            {settings.business_name}
          </p>
          <h1 className="font-editorial text-4xl sm:text-6xl font-semibold text-ink">
            Service Menu
          </h1>
          <p className="mt-2 text-sm text-ink/65 max-w-2xl">
            All prices are in Indian Rupees (INR). Services awaiting final brochure price verification display <strong>Price on Enquiry</strong>.
          </p>
        </div>

        {/* Filter Bar */}
        <div className="bg-white border border-gold/25 p-4 sm:p-5 mb-8 grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-ink/40 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search haircuts, facial, keratin, bridal..."
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-ink/15 focus:outline-none focus:border-gold"
            />
          </div>
          <div className="md:col-span-3">
            <select
              value={activeCategory}
              onChange={(e) => setFilter('category', e.target.value)}
              aria-label="Filter by category"
              className="w-full py-2.5 px-3 text-sm border border-ink/15 bg-white focus:outline-none focus:border-gold"
            >
              <option value="all">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.slug}>{c.name}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={activeGender}
              onChange={(e) => setFilter('gender', e.target.value)}
              aria-label="Filter by audience"
              className="w-full py-2.5 px-3 text-sm border border-ink/15 bg-white focus:outline-none focus:border-gold"
            >
              <option value="all">All</option>
              <option value="women">Women</option>
              <option value="men">Men</option>
              <option value="unisex">Unisex</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              aria-label="Sort services"
              className="w-full py-2.5 px-3 text-sm border border-ink/15 bg-white focus:outline-none focus:border-gold"
            >
              <option value="default">Featured Order</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        {/* Service Cards */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-ink/10 p-12 text-center text-ink/65 text-sm">
            No published services match your filter. Try clearing the search or check back after the administrator publishes draft services.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((svc) => (
              <div
                key={svc.id}
                className="bg-white border border-ink/10 hover:border-gold transition-colors p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] uppercase tracking-[0.18em] text-gold-dark font-medium">
                      {svc.category_name}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 bg-ivory text-ink/65">
                      {svc.gender}
                    </span>
                  </div>
                  <h2 className="font-editorial text-2xl font-semibold text-ink">{svc.name}</h2>
                  {svc.duration_minutes && (
                    <div className="mt-1 text-xs text-ink/55">{svc.duration_minutes} mins</div>
                  )}

                  {/* Variants */}
                  {svc.variants && svc.variants.length > 0 && (
                    <div className="mt-3 space-y-1.5 bg-ivory/70 p-3 text-xs">
                      {svc.variants.map((v) => (
                        <div key={v.id} className="flex items-center justify-between">
                          <span className="text-ink/80">{v.name}</span>
                          <span className="font-semibold text-ink">
                            {v.price_verified ? formatINR(v.price) : 'Enquire'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mt-5 pt-4 border-t border-ivory flex items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] uppercase tracking-wider text-ink/50">
                      {svc.variants?.length ? 'Starting at' : 'Price'}
                    </div>
                    <div className="text-lg font-semibold text-ink">
                      {svc.price_verified ? formatINR(svc.base_price) : 'Price on Enquiry'}
                    </div>
                  </div>
                  <a
                    href={buildWhatsAppLink(
                      settings.whatsapp_number,
                      `Hi ${settings.business_name}, I'd like to enquire about "${svc.name}".`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-gold text-xs uppercase tracking-[0.14em] hover:bg-ink hover:text-white hover:border-ink transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Enquire
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
