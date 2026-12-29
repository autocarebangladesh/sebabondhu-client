-- Stable external source identity enables safe repeat imports without duplicates.
alter table public.local_places
  add column if not exists source_record_id text;

create unique index if not exists local_places_source_identity_uidx
  on public.local_places (source_name, source_record_id)
  where source_record_id is not null and source_name is not null;

comment on column public.local_places.source_record_id is
  'Stable identifier assigned by the source registry; used with source_name for idempotent imports.';
