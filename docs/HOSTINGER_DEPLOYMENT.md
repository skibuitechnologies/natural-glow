# Hostinger PHP & MySQL Production Deployment Guide

## 1. Required Hosting Capabilities
- PHP 8.2+ with extensions: `bcmath`, `ctype`, `fileinfo`, `gd` (with WebP), `json`, `mbstring`, `openssl`, `pdo_mysql`, `tokenizer`, `xml`
- MySQL 8.0+ / MariaDB 10.6+
- SSL/HTTPS enabled (Free Let's Encrypt on Hostinger)
- SSH access (recommended for Composer & Artisan commands)

## 2. Same-Origin Layout (Recommended)
Keep Laravel source files **outside** `public_html`:
```
/home/uXXXX/
├── nature-glow-api/        # backend/ source (NOT web-accessible)
└── public_html/
    ├── index.html          # from frontend/dist/
    ├── assets/             # from frontend/dist/assets/
    ├── animations/         # from frontend/dist/animations/
    └── api/                # symlink or router to nature-glow-api/public/
```

## 3. Backend Setup
1. Upload `backend/` to `/home/uXXXX/nature-glow-api/`.
2. Copy `.env.example` to `.env`, set `APP_URL`, `DB_*`, `SANCTUM_STATEFUL_DOMAINS`, and ensure `APP_DEBUG=false`.
3. Install dependencies & generate key:
   ```bash
   cd ~/nature-glow-api
   composer install --no-dev --optimize-autoloader
   php artisan key:generate
   php artisan migrate --force
   php artisan db:seed --force
   ```
4. Create the single administrator account securely (no hardcoded passwords):
   ```bash
   php artisan natureglow:create-admin
   ```
5. Link storage and optimize caches:
   ```bash
   php artisan storage:link
   php artisan config:cache
   php artisan route:cache
   ```

## 4. Frontend Build & Upload
1. Locally run `cd frontend && npm run build`.
2. Upload the contents of `frontend/dist/` into `public_html/`.
3. Add SPA rewrite rules in `public_html/.htaccess` (leaving `/api` routed to Laravel and `/animations` served with `Cache-Control: public, max-age=2592000, immutable`).

## 5. Verification Checklist
- [ ] Verify brochure prices flagged `Unverified` in **Admin → Services & Prices**
- [ ] Fill verified street address, opening hours, and Google Maps link in **Admin → Business & Tax**
- [ ] Leave GST disabled unless verified GSTIN is provided
- [ ] Test one real invoice + A4 PDF download + Void
- [ ] Configure `print-bridge/config.json` once physical printer model is supplied and run Test Print
