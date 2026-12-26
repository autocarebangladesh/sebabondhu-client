create or replace function public.assign_company_work_order_workers(
  p_work_order_id uuid,
  p_worker_ids uuid[]
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.company_work_orders%rowtype;
  v_worker_count integer;
  v_per_worker numeric;
begin
  if p_worker_ids is null
     or cardinality(p_worker_ids) = 0
     or cardinality(p_worker_ids) > 100
     or cardinality(p_worker_ids) <> (select count(distinct x) from unnest(p_worker_ids) as x) then
    raise exception 'সঠিক কর্মী নির্বাচন করুন।' using errcode = '22023';
  end if;

  select * into v_order
  from public.company_work_orders
  where id = p_work_order_id
  for update;

  if not found then
    raise exception 'কাজের অর্ডার পাওয়া যায়নি।' using errcode = 'P0002';
  end if;

  if v_order.quote_status <> 'customer_approved' or v_order.status <> 'approved' then
    raise exception 'গ্রাহকের অনুমোদিত অর্ডার ছাড়া কর্মী বরাদ্দ করা যাবে না।' using errcode = '55000';
  end if;

  if cardinality(p_worker_ids) <> v_order.workers_required then
    raise exception 'অর্ডারে যতজন কর্মী চাওয়া হয়েছে ঠিক ততজন নির্বাচন করুন।' using errcode = '22023';
  end if;

  -- Lock worker rows in a stable order so two simultaneous assignments cannot
  -- reserve the same worker for different jobs.
  perform w.id
  from public.company_workers w
  where w.id = any(p_worker_ids)
  order by w.id
  for update;

  select count(*) into v_worker_count
  from public.company_workers w
  where w.id = any(p_worker_ids)
    and w.availability_status = 'available'
    and w.verification_status = 'verified';

  if v_worker_count <> cardinality(p_worker_ids) then
    raise exception 'নির্বাচিত সব কর্মী যাচাইকৃত ও ফাঁকা নেই।' using errcode = '55000';
  end if;

  v_per_worker := coalesce(v_order.worker_wage_total, 0) / cardinality(p_worker_ids);

  insert into public.company_work_assignments (work_order_id, worker_id, agreed_wage)
  select p_work_order_id, x, v_per_worker
  from unnest(p_worker_ids) as x;

  update public.company_workers
  set availability_status = 'assigned', updated_at = now()
  where id = any(p_worker_ids);

  update public.company_work_orders
  set status = 'workers_assigned', updated_at = now()
  where id = p_work_order_id
  returning * into v_order;

  return jsonb_build_object('success', true, 'order', to_jsonb(v_order));
end;
$$;

revoke all on function public.assign_company_work_order_workers(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.assign_company_work_order_workers(uuid, uuid[]) to service_role;