-- Expand the verified local directory for agriculture and education.
alter table public.local_places drop constraint if exists local_places_category_check;
alter table public.local_places add constraint local_places_category_check check (
 category in (
 'hospital','clinic','pharmacy','police','fire_service','ambulance',
 'bus_station','rail_station','launch_terminal','hotel','restaurant','market','shop',
 'school','college','university','government_office','bank','post_office','garage',
 'electrician','plumber','mechanic','transport','agriculture','other',
 'agriculture_office','fertilizer_seed_shop','farm_equipment_rental','agricultural_worker',
 'madrasa','technical_training','coaching_center'
 )
);
