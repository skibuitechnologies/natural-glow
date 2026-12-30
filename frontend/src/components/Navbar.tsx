import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, Shield, X } from 'lucide-react';
import { useSalon } from '../store/SalonContext';
import { buildWhatsAppLink } from '../services/api';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: "Men's", to: '/services?gender=men' },
  { label: "Women's", to: '/services?gender=women' },
  { label: 'Bridal', to: '/services?category=bridal-makeup' },
  { label: 'Offers', to: '/#offers' },
  { label: 'About', to: '/#about' },
  { label: 'Contact', to: '/#contact' },
];

export const Navbar: React.FC = () => {
  const { settings } = useSalon();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const waUrl = buildWhatsAppLink(
    settings.whatsapp_number,
    `Hi ${settings.business_name}, I would like to enquire about your salon services.`
  );

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-white/92 backdrop-blur-md border-b border-gold/25 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand Logo (replaceable via Admin settings) */}
        <Link to="/" className="flex items-center gap-3 shrink-0">
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.business_name} className="h-9 w-auto object-contain" />
          ) : (
            <div className="flex flex-col leading-none">
              <span className="font-editorial text-xl sm:text-2xl font-semibold tracking-wide text-ink">
                Nature <span className="text-gold-dark">Glow</span>
              </span>
              <span className="text-[9px] uppercase tracking-[0.26em] text-ink/60">Family Salon</span>
            </div>
          )}
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              className={`text-xs uppercase tracking-[0.16em] font-medium transition-colors hover:text-gold-dark ${
                location.pathname === link.to ? 'text-gold-dark' : 'text-ink/80'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2.5">
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 bg-ink text-white text-xs uppercase tracking-[0.14em] font-medium hover:bg-gold-dark transition-colors"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            WhatsApp
          </a>
          <Link
            to="/admin"
            title="Admin & POS Login"
            className="p-2 border border-ink/15 hover:border-gold text-ink/70 hover:text-gold-dark transition-colors"
          >
            <Shield className="w-4 h-4" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="lg:hidden p-2 border border-ink/15 text-ink"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="lg:hidden bg-white border-t border-gold/20 px-5 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.to}
              onClick={() => setOpen(false)}
              className="block py-2.5 text-sm uppercase tracking-[0.16em] text-ink/85 border-b border-ivory hover:text-gold-dark"
            >
              {link.label}
            </Link>
          ))}
          <a
            href={waUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-3 w-full inline-flex items-center justify-center gap-2 px-4 py-3 bg-ink text-white text-xs uppercase tracking-[0.16em] font-medium"
          >
            <MessageCircle className="w-4 h-4" />
            Enquire on WhatsApp
          </a>
        </div>
      )}
    </header>
  );
};
