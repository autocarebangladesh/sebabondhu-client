-- Customer possession proof for booking completion and feedback.
-- This migration is additive. Apply only through the reviewed release process.
create table if not exists public.booking_completion_tokens (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  token_hash text not null,
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists booking_completion_tokens_expires_at_idx
  on public.booking_completion_tokens (expires_at);

alter table public.booking_completion_tokens enable row level security;
revoke all on table public.booking_completion_tokens from anon, authenticated;
grant all on table public.booking_completion_tokens to service_role;

create or replace function public.confirm_booking_completion(
  p_booking_code text,
  p_phone text,
  p_token_hash text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_booking public.bookings%rowtype;
  v_token public.booking_completion_tokens%rowtype;
  v_category text;
  v_group text;
  v_percent numeric;
  v_digits text;
begin
  select * into v_booking
  from public.bookings
  where booking_code = p_booking_code
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  v_digits := regexp_replace(coalesce(v_booking.customer_phone, ''), '[^0-9]', '', 'g');
  if v_digits like '8801%' then
    v_digits := '0' || substr(v_digits, 4);
  end if;
  if v_digits <> p_phone then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;

  select * into v_token
  from public.booking_completion_tokens
  where booking_id = v_booking.id and token_hash = p_token_hash
  for update;

  if not found then
    return jsonb_build_object('ok', false, 'reason', 'invalid_code');
  end if;

  if v_booking.customer_confirmed_completion and v_token.consumed_at is not null then
    return jsonb_build_object('ok', true, 'already_confirmed', true);
  end if;

  if v_token.expires_at <= now() then
    return jsonb_build_object('ok', false, 'reason', 'expired');
  end if;

  if v_booking.status <> 'completed' then
    return jsonb_build_object('ok', false, 'reason', 'not_completed');
  end if;

  if v_booking.assigned_provider_id is null or coalesce(v_booking.final_amount, 0) <= 0 then
    return jsonb_build_object('ok', false, 'reason', 'booking_incomplete');
  end if;

  select sc.name_bn into v_category
  from public.service_types st
  join public.service_categories sc on sc.id = st.category_id
  where st.id = v_booking.service_type_id;

  if coalesce(v_category, '') ilike '%গাড়ি%' or coalesce(v_category, '') ilike '%বাইক%' then
    v_group := 'vehicle';
  elsif coalesce(v_category, '') ilike '%পরিবহন%' or coalesce(v_category, '') ilike '%কৃষি%' then
    v_group := 'transport_agriculture';
  elsif coalesce(v_category, '') ilike '%শ্রমিক%' then
    v_group := 'labor';
  elsif coalesce(v_category, '') ilike '%কম্পিউটার%' or coalesce(v_category, '') ilike '%মোবাইল%'
     or coalesce(v_category, '') ilike '%ইভেন্ট%' or coalesce(v_category, '') ilike '%অন্যান্য%' then
    v_group := 'other';
  else
    v_group := 'household';
  end if;

  select commission_percent into v_percent
  from public.commission_rules
  where service_group = v_group and is_active = true
  limit 1;

  if v_percent is null then
    return jsonb_build_object('ok', false, 'reason', 'commission_rule_missing');
  end if;

  insert into public.commission_ledger (
    booking_id, provider_id, gross_amount, commission_percent,
    commission_amount, payment_status
  ) values (
    v_booking.id, v_booking.assigned_provider_id, v_booking.final_amount,
    v_percent, round(v_booking.final_amount * v_percent / 100, 2), 'due'
  )
  on conflict (booking_id) do nothing;

  update public.booking_completion_tokens
  set consumed_at = coalesce(consumed_at, now())
  where id = v_token.id;

  update public.bookings
  set customer_confirmed_completion = true, updated_at = now()
  where id = v_booking.id;

  return jsonb_build_object('ok', true, 'already_confirmed', false);
end;
$function$;

revoke all on function public.confirm_booking_completion(text, text, text) from public, anon, authenticated;
grant execute on function public.confirm_booking_completion(text, text, text) to service_role;
