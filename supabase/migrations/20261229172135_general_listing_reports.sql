create table if not exists public.listing_reports (
  id uuid primary key default gen_random_uuid(),
  target_type text not null check (target_type in ('place','shop','labor_job')),
  target_id uuid not null,
  target_name text not null,
  reason text not null check (reason in ('fake','wrong_contact','fraud','harassment','unsafe','duplicate','other')),
  details text not null check (char_length(details) between 10 and 2000),
  reporter_phone text,
  status text not null default 'new' check (status in ('new','reviewing','resolved','rejected')),
  admin_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists listing_reports_status_created_idx on public.listing_reports(status, created_at desc);
create index if not exists listing_reports_target_idx on public.listing_reports(target_type, target_id);
alter table public.listing_reports enable row level security;
comment on table public.listing_reports is 'Reports about public place, shop and labor-job listings. Public writes are rate-limited through server API; reads and moderation use server-side admin API.';
