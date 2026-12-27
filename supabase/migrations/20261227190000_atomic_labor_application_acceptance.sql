-- Serialize labor application acceptance per job and update application/job atomically.
-- Called only by the server-side Admin API using the Supabase service role.
create or replace function public.accept_labor_job_application(p_application_id uuid)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_application public.labor_job_applications%rowtype;
  v_job public.labor_job_requests%rowtype;
  v_worker public.worker_profiles%rowtype;
  v_accepted_count integer;
  v_next_status text;
begin
  select * into v_application
  from public.labor_job_applications
  where id = p_application_id
  for update;

  if not found then
    raise exception 'আবেদনটি পাওয়া যায়নি অথবা আগে সিদ্ধান্ত হয়েছে.';
  end if;
  if v_application.status <> 'pending' then
    raise exception 'আবেদনটি পাওয়া যায়নি অথবা আগে সিদ্ধান্ত হয়েছে.';
  end if;

  -- A row lock serializes every acceptance for this job.
  select * into v_job
  from public.labor_job_requests
  where id = v_application.job_id
  for update;

  if not found then
    raise exception 'কাজটি এখন শ্রমিক নিয়োগের জন্য প্রস্তুত নয়.';
  end if;
  if v_job.status not in ('reviewing', 'workers_found') or v_job.assigned_rep_id is null then
    raise exception 'কাজটি এখন শ্রমিক নিয়োগের জন্য প্রস্তুত নয়.';
  end if;

  select * into v_worker
  from public.worker_profiles
  where id = v_application.worker_id
  for share;

  if not found then
    raise exception 'শ্রমিকের যাচাইকরণ বা জেলার তথ্য কাজের সঙ্গে মেলেনি.';
  end if;
  if v_worker.verification_status <> 'verified' or v_worker.is_active is not true
     or v_worker.district_id <> v_job.district_id then
    raise exception 'শ্রমিকের যাচাইকরণ বা জেলার তথ্য কাজের সঙ্গে মেলেনি.';
  end if;

  if exists (
    select 1 from public.labor_job_applications
    where job_id = v_job.id and worker_id = v_worker.id and status = 'accepted'
  ) then
    raise exception 'এই শ্রমিককে কাজটিতে আগেই গ্রহণ করা হয়েছে।';
  end if;

  select count(*) into v_accepted_count
  from public.labor_job_applications
  where job_id = v_job.id and status = 'accepted';

  if v_accepted_count >= v_job.worker_count then
    raise exception 'এই কাজের প্রয়োজনীয় শ্রমিকসংখ্যা পূরণ হয়েছে।';
  end if;

  update public.labor_job_applications
  set status = 'accepted', updated_at = now()
  where id = v_application.id and status = 'pending';

  if not found then
    raise exception 'আবেদনটি ইতিমধ্যে পরিবর্তিত হয়েছে।';
  end if;

  v_accepted_count := v_accepted_count + 1;
  v_next_status := case
    when v_accepted_count >= v_job.worker_count then 'assigned'
    else 'workers_found'
  end;

  update public.labor_job_requests
  set status = v_next_status, updated_at = now()
  where id = v_job.id;

  return jsonb_build_object(
    'application_id', v_application.id,
    'job_id', v_job.id,
    'accepted_count', v_accepted_count,
    'required_count', v_job.worker_count,
    'job_status', v_next_status
  );
end;
$$;

revoke all on function public.accept_labor_job_application(uuid) from public, anon, authenticated;
grant execute on function public.accept_labor_job_application(uuid) to service_role;

comment on function public.accept_labor_job_application(uuid) is
  'Atomically accepts one verified worker application while enforcing per-job capacity.';
