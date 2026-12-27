-- AZAIRE Perfume House — Supabase PostgreSQL Schema & Seed Data
-- Run this script once in your Supabase SQL Editor.

create table if not exists public.fragrances (
  id text primary key,
  name text not null,
  eyebrow text not null,
  category text not null check (category in ('FOR HIM', 'FOR HER', 'UNISEX')),
  format text not null,
  price integer not null,
  description text not null,
  visual_type text not null default 'tin' check (visual_type in ('tin', 'monogram')),
  image_url text,
  monogram_letter text,
  accent_note text not null,
  in_stock boolean not null default true,
  notes jsonb not null default '{"top":"","heart":"","base":""}'::jsonb,
  longevity text not null,
  intensity text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.combos (
  id text primary key,
  name text not null,
  pair text not null,
  price integer not null,
  original_price integer not null,
  description text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.orders (
  id text primary key,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null,
  shipping_address text not null,
  items jsonb not null,
  total integer not null,
  status text not null default 'Pending' check (status in ('Pending', 'Hand-Poured', 'Dispatched', 'Delivered', 'Cancelled')),
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id text primary key,
  name text not null,
  rating text not null,
  message text not null,
  date text not null,
  approved boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.waitlist (
  id text primary key,
  email text not null,
  preferred_size text not null default '50ml',
  created_at timestamptz not null default now()
);

alter table public.fragrances add column if not exists image_url text;

-- Restrict direct browser access (anon/authenticated), enable RLS, and allow server-side service_role
revoke all on all tables in schema public from anon, authenticated;
grant usage on schema public to service_role;
grant all privileges on all tables in schema public to service_role;

alter table public.fragrances enable row level security;
alter table public.combos enable row level security;
alter table public.orders enable row level security;
alter table public.feedback enable row level security;
alter table public.waitlist enable row level security;

drop policy if exists "service_role_all_fragrances" on public.fragrances;
create policy "service_role_all_fragrances" on public.fragrances for all to service_role using (true) with check (true);
drop policy if exists "service_role_all_combos" on public.combos;
create policy "service_role_all_combos" on public.combos for all to service_role using (true) with check (true);
drop policy if exists "service_role_all_orders" on public.orders;
create policy "service_role_all_orders" on public.orders for all to service_role using (true) with check (true);
drop policy if exists "service_role_all_feedback" on public.feedback;
create policy "service_role_all_feedback" on public.feedback for all to service_role using (true) with check (true);
drop policy if exists "service_role_all_waitlist" on public.waitlist;
create policy "service_role_all_waitlist" on public.waitlist for all to service_role using (true) with check (true);

-- Seed Signature Fragrances
insert into public.fragrances (
  id, name, eyebrow, category, format, price, description,
  visual_type, monogram_letter, accent_note, in_stock, notes, longevity, intensity
) values
  (
    'shafaa',
    'Shafaa',
    'SIGNATURE · FOR HER',
    'FOR HER',
    'Solid Extrait · 15g',
    499,
    'Luminous white jasmine and Kashmir saffron resting on a veil of warm cashmere musk.',
    'tin',
    null,
    'Floral Amber',
    true,
    '{"top":"Kashmir Saffron, Pink Pepper, Bergamot Zest","heart":"Night-Blooming Jasmine, Turkish Rose, Orris","base":"Cashmere Musk, Golden Amber, Sandalwood"}'::jsonb,
    '8–10 Hours on pulse points',
    'Intimate to Moderate Sillage'
  ),
  (
    'veloure',
    'Velouré',
    'SIGNATURE · FOR HIM',
    'FOR HIM',
    'Solid Extrait · 15g',
    499,
    'Smoked Haitian vetiver and Atlas cedarwood tempered by crushed black pepper and ambergris.',
    'tin',
    null,
    'Woody Spice',
    true,
    '{"top":"Crushed Black Pepper, Cardamom, Bitter Orange","heart":"Smoked Vetiver, Atlas Cedarwood, Nutmeg","base":"Dark Ambergris, Leather, Smoked Patchouli"}'::jsonb,
    '10–12 Hours on skin',
    'Rich, Commanding Presence'
  ),
  (
    'elan-dor',
    'Élan D''or',
    'ATELIER · UNISEX',
    'UNISEX',
    'Solid Extrait · 15g',
    549,
    'Sun-drenched Sicilian bergamot and golden neroli layered over resinous labdanum and aged oud.',
    'tin',
    null,
    'Citrus Resin',
    true,
    '{"top":"Sicilian Bergamot, Mandarin Peel, Aldehydes","heart":"Golden Neroli, Labdanum, Incense Smoke","base":"Aged Agarwood, Benzoin, Roasted Tonka"}'::jsonb,
    '9–11 Hours on skin',
    'Radiant & Balanced'
  ),
  (
    'sana-al-nure',
    'Sana-Al-Noir',
    'LIMITED EDITION · UNISEX',
    'UNISEX',
    'Solid Extrait · 15g',
    599,
    'Sacred Omani frankincense and Damascus rose infused with Mysore sandalwood and glowing amber.',
    'monogram',
    'S',
    'Royal Oud & Rose',
    true,
    '{"top":"Omani Frankincense, Cardamom Pod, Clove","heart":"Damascus Rose, Myrrh, Velvet Honey","base":"Mysore Sandalwood, Amber Resin, White Oud"}'::jsonb,
    '12+ Hours on pulse points',
    'Opulent & Lingering'
  )
on conflict (id) do nothing;

-- Seed Two-Perfume Signature Combos
insert into public.combos (id, name, pair, price, original_price, description) values
  (
    'combo-signature-duo',
    'Shafaa + Velouré',
    'For Her & For Him · 2 × 15g',
    899,
    998,
    'Our contrasting day-to-night pairing uniting luminous jasmine saffron with smoked cedarwood.'
  ),
  (
    'combo-golden-reserve',
    'Velouré + Élan D''or',
    'Woody & Citrus Oud · 2 × 15g',
    949,
    1048,
    'Crisp Sicilian neroli meets deep vetiver and leather for effortless layering.'
  ),
  (
    'combo-royal-atelier',
    'Élan D''or + Sana-Al-Noir',
    'Unisex Atelier Pair · 2 × 15g',
    1049,
    1148,
    'Two radiant unisex extraits crafted for evening ceremonies and signature gifting.'
  )
on conflict (id) do nothing;
