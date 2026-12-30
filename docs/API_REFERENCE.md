# Nature Glow Family Salon — REST API Reference (`/api/v1`)

## Public Endpoints (No Auth)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/public/bootstrap` | Public business settings, hero/about content, active posters, active combos, public coupons |
| GET | `/public/categories` | Published service categories with verified starting prices |
| GET | `/public/services` | Searchable/filterable published services (`?q=`, `?category=`, `?gender=`, `?sort=`) |
| GET | `/public/gallery` | Published gallery items |
| GET | `/public/animations` | Active animation sequences & configurable scene mappings |

## Authentication (Single Admin Role)
| Method | Path | Description |
|--------|------|-------------|
| POST | `/auth/login` | Rate-limited login returning Sanctum token |
| GET | `/admin/me` | Current authenticated admin profile |
| POST | `/admin/logout` | Revoke current access token |
| POST | `/admin/change-password` | Update admin password |

## Protected Admin Endpoints (`Authorization: Bearer <token>`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/admin/dashboard/overview` | Live revenue, invoice count, payment breakdown, popular services |
| GET/POST | `/admin/categories` | List or create service categories |
| GET/POST | `/admin/services` | List (`?unverified_only=1`) or create services with variants |
| PUT/DELETE | `/admin/services/{id}` | Update/verify price or safely archive (soft delete) |
| GET/POST | `/admin/invoices` | Filterable invoice history & transactional POS billing (`idempotency_key` supported) |
| GET | `/admin/invoices/{id}` | Full invoice snapshot with items, payments, adjustments |
| POST | `/admin/invoices/{id}/void` | Void invoice with required reason & audit log |
| POST | `/admin/invoices/{id}/refund` | Record full or partial refund |
| GET | `/admin/invoices/{id}/pdf` | Download Dompdf invoice (`?format=58mm\|80mm\|a4`) |
| POST | `/admin/invoices/{id}/print` | Queue thermal print job for local bridge |
| GET/POST | `/admin/printers` | List or register printer device (returns pairing token once) |
| POST | `/admin/printers/{id}/test-print` | Queue thermal test receipt |

## Print Bridge Endpoints (`X-Printer-Token: <pairing_token>`)
| Method | Path | Description |
|--------|------|-------------|
| GET | `/print-bridge/jobs` | Poll queued print jobs (marks `sent`) |
| POST | `/print-bridge/jobs/{jobUid}/status` | Report `confirmed` or `failed` with optional `error_message` |
