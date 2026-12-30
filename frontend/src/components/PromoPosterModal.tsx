import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useSalon } from '../store/SalonContext';

export const PromoPosterModal: React.FC = () => {
  const { posters } = useSalon();
  const [visible, setVisible] = useState(false);

  const now = Date.now();
  const activePoster = posters
    .filter((p) => {
      if (!p.is_active) return false;
      if (p.starts_at && new Date(p.starts_at).getTime() > now) return false;
      if (p.expires_at && new Date(p.expires_at).getTime() < now) return false;
      return true;
    })
    .sort((a, b) => b.priority - a.priority)[0];

  useEffect(() => {
    if (!activePoster) return;
    const key = `ng_poster_seen_${activePoster.id}`;
    if (activePoster.popup_frequency === 'once_per_session' && sessionStorage.getItem(key)) return;
    if (activePoster.popup_frequency === 'once_per_day') {
      const last = localStorage.getItem(key);
      if (last && Date.now() - Number(last) < 86400_000) return;
    }

    const timer = setTimeout(() => {
      setVisible(true);
      if (activePoster.popup_frequency === 'once_per_session') sessionStorage.setItem(key, '1');
      if (activePoster.popup_frequency === 'once_per_day') localStorage.setItem(key, String(Date.now()));
    }, activePoster.delay_ms || 1200);

    return () => clearTimeout(timer);
  }, [activePoster?.id]);

  if (!visible || !activePoster) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={activePoster.title}
    >
      <div className="relative bg-white max-w-md w-full border border-gold/40 shadow-2xl overflow-hidden">
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="Close promotion"
          className="absolute top-3 right-3 z-10 w-8 h-8 bg-white/90 text-ink flex items-center justify-center border border-ink/15 hover:bg-ink hover:text-white transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
        {activePoster.image_url && (
          <img
            src={activePoster.image_url}
            alt={activePoster.title}
            className="w-full max-h-[60vh] object-contain bg-ivory"
          />
        )}
        <div className="p-5 text-center">
          <h3 className="font-editorial text-2xl font-semibold text-ink">{activePoster.title}</h3>
          {activePoster.description && (
            <p className="mt-1.5 text-sm text-ink/70">{activePoster.description}</p>
          )}
          {activePoster.button_text && activePoster.button_url && (
            <a
              href={activePoster.button_url}
              onClick={() => setVisible(false)}
              className="mt-4 inline-block px-6 py-2.5 bg-ink text-white text-xs uppercase tracking-[0.18em] hover:bg-gold-dark transition-colors"
            >
              {activePoster.button_text}
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
