-- Stable source identity makes repeated official registry imports idempotent.
-- Existing manually verified records are preserved by importer Prefer: resolution=ignore-duplicates.
alter table public.local_places
  add column if not exists source_record_id text;

create unique index if not exists local_places_source_identity_uidx
  on public.local_places (source_name, source_record_id)
  where source_name is not null and source_record_id is not null;
