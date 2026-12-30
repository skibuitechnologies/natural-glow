import React from 'react';
import { Link } from 'react-router-dom';
import { Instagram, MapPin, Phone } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const Footer: React.FC = () => {
  const { settings } = useSalon();
  return (
    <footer className="bg-ink text-white pt-16 pb-10 no-print">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
        <div className="md:col-span-2">
          <h3 className="font-editorial text-3xl font-semibold tracking-wide">
            Nature <span className="text-gold">Glow</span> Family Salon
          </h3>
          <p className="mt-2 text-xs uppercase tracking-[0.24em] text-gold-champagne">
            {settings.tagline}
          </p>
          <p className="mt-4 text-sm text-white/65 max-w-md leading-relaxed">
            Premium family and unisex salon in {settings.city} offering hair care, grooming, skincare, bridal artistry, and relaxing wellness rituals.
          </p>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-4">Explore</h4>
          <ul className="space-y-2.5 text-sm text-white/75">
            <li><Link to="/" className="hover:text-gold transition-colors">Home</Link></li>
            <li><Link to="/services" className="hover:text-gold transition-colors">All Services</Link></li>
            <li><Link to="/services?category=bridal-makeup" className="hover:text-gold transition-colors">Bridal Makeup</Link></li>
            <li><Link to="/services?category=hair-treatments" className="hover:text-gold transition-colors">Hair Treatments</Link></li>
            <li><Link to="/services?category=facial" className="hover:text-gold transition-colors">Facial & Skincare</Link></li>
            <li><Link to="/admin" className="hover:text-gold transition-colors">Admin & POS</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs uppercase tracking-[0.2em] text-gold mb-4">Contact</h4>
          <ul className="space-y-3 text-sm text-white/75">
            <li className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <span>{settings.address || settings.city}</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone className="w-4 h-4 text-gold shrink-0 mt-0.5" />
              <div className="flex flex-col gap-1">
                <a href={`tel:${settings.phone_primary.replace(/\s+/g, '')}`} className="hover:text-gold">
                  {settings.phone_primary}
                </a>
                <a href={`tel:${settings.phone_secondary.replace(/\s+/g, '')}`} className="hover:text-gold">
                  {settings.phone_secondary}
                </a>
              </div>
            </li>
            <li>
              <a
                href={settings.instagram_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold transition-colors"
              >
                <Instagram className="w-4 h-4 text-gold" />
                @nature_glow_salon_villupuram
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/50">
        <span>&copy; {new Date().getFullYear()} {settings.business_name}. All rights reserved.</span>
        <span>Villupuram, Tamil Nadu, India</span>
      </div>
    </footer>
  );
};
