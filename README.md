# Nature Glow Family Salon — 3D Website & Smart POS Billing System

**Tagline:** A Family Salon With a Natural Touch  
**Location:** Villupuram, Tamil Nadu, India  
**Contact:** +91 79044 17284 / +91 94877 14638  
**Instagram:** https://www.instagram.com/nature_glow_salon_villupuram/

## Project Structure

- `animations/` — Original untouched client animation archives (`first-jpg-frames.zip`, `second-jpg-frames.zip`), source videos, and printed brochure photos.
- `scripts/` — Reusable Python scripts:
  - `prepare_animations.py` — Extracts, naturally sorts, validates, optimizes to WebP, and writes `frontend/public/animations/manifest.json`.
  - `validate_assets.py` — Confirms all frames and posters exist with zero gaps.
- `frontend/` — React + TypeScript + Vite + Tailwind CSS + GSAP ScrollTrigger + Lenis + Recharts.
  - Public homepage with pinned **contain-based HTML5 Canvas** scroll-controlled 3D transformation (394 WebP frames, 11.34 MB total, down 91.7% from 137 MB).
  - Dedicated searchable `/services` catalogue with 18 brochure categories and `Price on Enquiry` for unverified prices.
  - Secure `/admin` dashboard & integrated POS billing system (58mm/80mm/A4 receipt printing, void/refund, CSV export, price verification workflow, combos, coupons, promo posters, gallery, printer settings, business/tax config).
- `backend/` — PHP Laravel 11 REST API + Sanctum + MySQL (24 normalized tables) + Dompdf PDF invoices + authoritative integer-paise `BillingService`.
- `print-bridge/` — Local Python Flask thermal printer bridge (Windows spooler / USB / Wi-Fi LAN IP:9100) polling the hosted API over outbound HTTPS with device pairing tokens.
- `docs/` — Hostinger deployment & API reference documentation.

## Quick Commands

### Regenerate Animation Assets
```powershell
python scripts/prepare_animations.py --source animations --output frontend/public/animations --width 1280 --quality 74 --fps 24
python scripts/validate_assets.py
```

### Run Frontend Dev Server
```powershell
cd frontend
npm install
npm run dev
```

### Production Build
```powershell
cd frontend
npm run build
```

### Setup Local Printer Bridge (Windows Billing PC)
See [`print-bridge/README.md`](print-bridge/README.md).

### Deploy to Hostinger (PHP + MySQL)
See [`docs/HOSTINGER_DEPLOYMENT.md`](docs/HOSTINGER_DEPLOYMENT.md).
