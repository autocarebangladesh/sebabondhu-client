-- Stable source identity makes repeated official registry imports idempotent.
-- PostgreSQL unique indexes allow multiple NULL source_record_id values, so a
-- non-partial index works with PostgREST on_conflict=source_name,source_record_id.
alter table public.local_places
  add column if not exists source_record_id text;

drop index if exists public.local_places_source_identity_uidx;
create unique index local_places_source_identity_uidx
  on public.local_places (source_name, source_record_id);
