-- Idempotent source key for repeatable official directory imports.
alter table public.local_places
  add column if not exists source_record_id text;

create unique index if not exists local_places_source_record_unique
  on public.local_places (source_name, source_record_id);

comment on column public.local_places.source_record_id is
  'Stable identifier assigned by the source dataset; used to upsert repeat imports without duplicates.';
