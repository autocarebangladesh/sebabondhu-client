create table if not exists public.representative_access_attempts (
  id uuid primary key default gen_random_uuid(),
  representative_id uuid not null references public.representatives(id) on delete cascade,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

create index if not exists representative_access_attempts_lookup_idx
  on public.representative_access_attempts(representative_id, ip_hash, created_at desc);

alter table public.representative_access_attempts enable row level security;
revoke all on public.representative_access_attempts from anon, authenticated;
grant all on public.representative_access_attempts to service_role;
