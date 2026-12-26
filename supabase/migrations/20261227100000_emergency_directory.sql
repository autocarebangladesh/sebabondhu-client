-- SebaBondhu nationwide emergency and health directory
create table if not exists public.emergency_directory (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 2 and 180),
  category text not null check (category in ('hospital','police','fire_service','ambulance','blood_donor','pharmacy','health_service','other')),
  district_id uuid references public.districts(id) on delete restrict,
  upazila text,
  union_name text,
  village_or_area text,
  address text,
  phone text,
  alternate_phone text,
  blood_group text check (blood_group is null or blood_group in ('A+','A-','B+','B-','AB+','AB-','O+','O-')),
  available_24h boolean not null default false,
  google_maps_url text,
  description text,
  source_name text,
  source_url text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','suspended')),
  last_verified_at timestamptz,
  is_active boolean not null default true,
  donor_consent boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint emergency_donor_consent_check check (category <> 'blood_donor' or donor_consent = true)
);
create index if not exists emergency_directory_location_idx on public.emergency_directory (district_id, upazila, union_name);
create index if not exists emergency_directory_category_idx on public.emergency_directory (category, verification_status, is_active);
create index if not exists emergency_directory_blood_idx on public.emergency_directory (blood_group, district_id) where category = 'blood_donor';
alter table public.emergency_directory enable row level security;
revoke all on public.emergency_directory from anon, authenticated;
grant select, insert, update, delete on public.emergency_directory to service_role;
