# AZAIRE Perfume — Production Deployment Guide (Supabase + Vercel)

Your storefront (`/`) and separate Admin Portal (`/admin`) automatically switch from local JSON (`data/db.json`) to **Supabase PostgreSQL** as soon as the Supabase environment variables are present.

## 1. Set Up Supabase (Database)
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor → New Query**, paste the contents of `supabase/schema.sql`, and click **Run**.
   - This creates `fragrances`, `combos`, `orders`, `feedback`, and `waitlist` tables with Row-Level Security (RLS) enabled and seeds your 4 signature fragrances + 3 combos.
3. Go to **Project Settings → API** and copy:
   - **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`)
   - **service_role secret key** (`SUPABASE_SERVICE_ROLE_KEY`) — *keep this server-side only, never expose it in client code.*

## 2. Deploy to Vercel
1. Push this repository to GitHub / GitLab / Bitbucket (or run `npx vercel` from the project root).
2. In Vercel **Project Settings → Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `AZAIRE_ADMIN_EMAIL` (your production admin email)
   - `AZAIRE_ADMIN_PASSWORD` (a strong admin password)
   - `AZAIRE_ADMIN_TOKEN` (a long random string for signing admin session cookies)
3. Deploy! Once live:
   - Customer Storefront: `https://your-domain.com/`
   - Separate Admin Portal: `https://your-domain.com/admin`
