create table if not exists public.public_api_rate_limits (
  key_hash text primary key check (key_hash ~ '^[0-9a-f]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);

alter table public.public_api_rate_limits enable row level security;
revoke all on public.public_api_rate_limits from anon, authenticated, public;
grant select, insert, update, delete on public.public_api_rate_limits to service_role;

create or replace function public.consume_public_api_rate_limit(
  p_key_hash text,
  p_limit integer,
  p_window_seconds integer
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  v_count integer;
begin
  if p_key_hash !~ '^[0-9a-f]{64}$'
     or p_limit < 1 or p_limit > 10000
     or p_window_seconds < 1 or p_window_seconds > 86400 then
    raise exception 'Invalid rate limit arguments';
  end if;

  insert into public.public_api_rate_limits (key_hash, window_started_at, request_count, updated_at)
  values (p_key_hash, now(), 1, now())
  on conflict (key_hash) do update
    set window_started_at = case
          when public.public_api_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
          then now()
          else public.public_api_rate_limits.window_started_at
        end,
        request_count = case
          when public.public_api_rate_limits.window_started_at <= now() - make_interval(secs => p_window_seconds)
          then 1
          else public.public_api_rate_limits.request_count + 1
        end,
        updated_at = now()
  returning request_count into v_count;

  return v_count <= p_limit;
end;
$$;

revoke all on function public.consume_public_api_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_public_api_rate_limit(text, integer, integer) to service_role;
