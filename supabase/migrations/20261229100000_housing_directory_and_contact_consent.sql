-- Add housing, property and local rental directory categories.
alter table public.local_places drop constraint if exists local_places_category_check;
alter table public.local_places add constraint local_places_category_check check (
 category in (
 'hospital','clinic','pharmacy','police','fire_service','ambulance',
 'bus_station','rail_station','launch_terminal','hotel','restaurant','market','shop',
 'school','college','university','government_office','bank','post_office','garage',
 'electrician','plumber','mechanic','transport','agriculture','other',
 'agriculture_office','fertilizer_seed_shop','farm_equipment_rental','agricultural_worker',
 'madrasa','technical_training','coaching_center',
 'house_rent','land_sale','property_sale','shop_rent','office_rent','hostel_mess',
 'vehicle_rental','tutor'
 )
);
alter table public.local_places
 add column if not exists public_contact_consent boolean not null default false;
comment on column public.local_places.public_contact_consent is
 'Explicit permission to display the submitted contact phone number publicly. False hides phone from public directory.';

alter table public.local_places
 add column if not exists price_amount numeric(14,2),
 add column if not exists price_unit text;
alter table public.local_places drop constraint if exists local_places_price_amount_check;
alter table public.local_places add constraint local_places_price_amount_check
 check (price_amount is null or price_amount >= 0);
alter table public.local_places drop constraint if exists local_places_price_unit_check;
alter table public.local_places add constraint local_places_price_unit_check
 check (price_unit is null or price_unit in ('total','monthly','daily','hourly','negotiable'));
comment on column public.local_places.price_amount is
 'Optional asking price for rental/property/service directory entries.';
comment on column public.local_places.price_unit is
 'Optional price unit: total, monthly, daily, hourly, or negotiable.';
