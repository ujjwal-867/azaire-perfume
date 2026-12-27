# AZAIRE Perfume House

Official storefront and executive admin portal for **AZAIRE Perfume**, built with **Next.js (App Router, TypeScript, Tailwind CSS)** and **Supabase (PostgreSQL)**.

## Features
- **Storefront (`/`)**: Curated 15g direct-use solid perfumes (**Shafaa**, **Velouré**, **Élan D'or**, **Sana-Al-Noir**), two-perfume signature combos, olfactory specifications, AZAIRE Privilege membership, moderated collector guestbook, Liquid Perfume waitlist, and WhatsApp Order Proforma checkout.
- **Admin Portal (`/admin`)**: Protected management console for fragrances, combos, order fulfillment, review moderation, and waitlist subscribers.
- **Trust & SEO**: Dynamic Schema.org `Product` JSON-LD, `/sitemap.xml`, `/robots.txt`, and dedicated `/privacy-policy`, `/terms`, `/shipping-policy`, and `/refund-policy` pages.

## Local Development
1. Copy `.env.example` to `.env.local` and set `AZAIRE_ADMIN_EMAIL`, `AZAIRE_ADMIN_PASSWORD`, and `AZAIRE_ADMIN_TOKEN` (plus Supabase keys for cloud persistence).
2. Run `npm install && npm run dev`.
3. Open `http://localhost:3000` (storefront) and `http://localhost:3000/admin` (admin portal).

## Production Deployment
See [DEPLOYMENT.md](./DEPLOYMENT.md) and [supabase/schema.sql](./supabase/schema.sql).
