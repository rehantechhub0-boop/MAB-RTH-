# MZG Connect — Digital Muzaffargarh

A fast, zero-build, physically verified local business directory and product catalog for Muzaffargarh, Punjab, Pakistan.

## Highlights
- **15 Physically Verified Businesses** across Qinwan Chowk, Hassan Plaza, Main & Sarafa Bazar, Water Plant, Alipur Road, Model Bazar, Jhang More, and Kameti Chowk.
- **10 Clean Categories** with custom icons, real-time PKT (`UTC+5`) Open/Closing Soon/Closed badges, and area/text search.
- **Interactive Muzaffargarh Live Map** (Leaflet + OpenStreetMap) with per-business GPS pins, area quick-filters, embedded drawer mini-maps, and direct Google Maps turn-by-turn directions.
- **Compressed & Color-Graded WebP Photography** (`images/brand/`, `images/shops/`, `images/products/`) with zoom lightbox for inspecting products and menus.
- **Direct WhatsApp Ordering** with multi-item cart inquiry on `products.html` and 0% commission.

## Reviews setup (shared across all visitors)
1. Create a Google Sheet with row 1 headers: `id | ts | name | shop | rating | message | approved`.
2. Extensions → Apps Script → paste `reviews-backend.gs` → Deploy → Web app (Execute as: Me, Access: Anyone).
3. Copy the Web App URL into `js/config.js` (`TESTIMONIAL_ENDPOINT`).
Without a URL, reviews are saved locally in the visitor's browser.
