-- Local shop directory: owner-submitted listings, visible after admin approval.
create table if not exists public.local_shops (
  id uuid primary key default gen_random_uuid(),
  shop_name text not null check (char_length(shop_name) between 2 and 160),
  owner_name text not null check (char_length(owner_name) between 2 and 120),
  contact_phone text not null,
  whatsapp_phone text,
  district_id uuid not null references public.districts(id),
  upazila text not null,
  union_name text,
  village_or_area text,
  address text not null,
  shop_category text not null,
  description text,
  products_services text[] not null default '{}',
  opening_hours text,
  verification_status text not null default 'pending' check (verification_status in ('pending','approved','rejected','suspended')),
  is_active boolean not null default true,
  created_by_rep_id uuid references public.representatives(id),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists local_shops_district_status_idx on public.local_shops(district_id, verification_status, is_active);
create index if not exists local_shops_category_idx on public.local_shops(shop_category);
create index if not exists local_shops_created_at_idx on public.local_shops(created_at desc);
alter table public.local_shops enable row level security;
revoke all on public.local_shops from anon, authenticated;
grant all on public.local_shops to service_role;