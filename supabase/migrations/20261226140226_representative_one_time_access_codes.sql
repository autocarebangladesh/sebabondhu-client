alter table public.representatives
  add column if not exists access_code_hash text,
  add column if not exists access_code_issued_at timestamptz,
  add column if not exists access_code_used_at timestamptz;

create table if not exists public.representative_access_sessions (
  id uuid primary key default gen_random_uuid(),
  representative_id uuid not null references public.representatives(id) on delete cascade,
  session_id uuid not null unique,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists representative_access_sessions_rep_idx
  on public.representative_access_sessions(representative_id);

alter table public.representative_access_sessions enable row level security;
revoke all on public.representative_access_sessions from anon, authenticated;
grant all on public.representative_access_sessions to service_role;
