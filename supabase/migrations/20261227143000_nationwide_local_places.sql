-- Nationwide searchable local place directory for SebaBondhu.
create table if not exists public.local_places (
 id uuid primary key default gen_random_uuid(),
 name text not null check (char_length(trim(name)) between 2 and 180),
 category text not null check (category in ('hospital','clinic','pharmacy','police','fire_service','ambulance','bus_station','rail_station','launch_terminal','hotel','restaurant','market','shop','school','college','university','government_office','bank','post_office','garage','electrician','plumber','mechanic','transport','agriculture','other')),
 district_id uuid references public.districts(id) on delete restrict,
 upazila text,
 union_name text,
 village_or_area text,
 address text,
 phone text,
 alternate_phone text,
 latitude double precision check(latitude is null or latitude between -90 and 90),
 longitude double precision check(longitude is null or longitude between -180 and 180),
 google_maps_url text,
 opening_hours text,
 description text,
 source_name text,
 source_url text,
 verification_status text not null default 'pending' check(verification_status in ('pending','verified','suspended')),
 last_verified_at timestamptz,
 is_active boolean not null default true,
 created_by text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists local_places_geo_idx on public.local_places(district_id,upazila,union_name);
create index if not exists local_places_category_idx on public.local_places(category,verification_status,is_active);
create index if not exists local_places_name_idx on public.local_places using gin(to_tsvector('simple',name));
alter table public.local_places enable row level security;
revoke all on public.local_places from anon,authenticated;
grant select,insert,update,delete on public.local_places to service_role;
