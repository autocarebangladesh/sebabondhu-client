import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

const ADMIN_EMAIL = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";

async function requireAdmin(req) {
  const user = await getAuthenticatedUser(req);
  return user?.email?.toLowerCase() === ADMIN_EMAIL;
}

async function supabase(path, options = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...options.headers,
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "Database request failed.");
  return data;
}

export async function GET(request) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [workers, jobs, representatives, applications] = await Promise.all([
      supabase("worker_profiles?select=id,full_name,phone,worker_type,district_id,upazila,union_name,village,skills,daily_wage_min,verification_status,created_by_rep_id,created_at,districts(district_name)&verification_status=eq.pending&order=created_at.desc"),
      supabase("labor_job_requests?select=id,job_code,customer_name,customer_phone,worker_type,work_title,work_details,worker_count,wage_amount,work_date,upazila,union_name,village,status,created_at,districts(district_name)&status=eq.new&order=created_at.desc"),
      supabase("representatives?select=id,full_name,phone,district_ids&is_active=eq.true&order=full_name"),
      supabase("labor_job_applications?select=id,job_id,worker_id,message,proposed_wage,status,created_at,worker_profiles(full_name,phone,worker_type,verification_status,district_id),labor_job_requests(job_code,work_title,worker_count,status,assigned_rep_id,district_id)&status=eq.pending&order=created_at.asc"),
    ]);
    return NextResponse.json({ workers, jobs, representatives, applications });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}

export async function PATCH(request) {
  if (!(await requireAdmin(request))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const kind = String(body.kind || "");
    const status = String(body.status || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "সঠিক আইডি দিন।" }, { status: 400 });

    if (kind === "worker" && status === "verified") {
      const repId = String(body.representative_id || "");
      if (!/^[0-9a-f-]{36}$/i.test(repId)) return NextResponse.json({ error: "শ্রমিকের জন্য প্রতিনিধি নির্বাচন করুন।" }, { status: 400 });
      const [workerRows, repRows] = await Promise.all([
        supabase(`worker_profiles?id=eq.${id}&verification_status=eq.pending&select=id,district_id`),
        supabase(`representatives?id=eq.${repId}&is_active=eq.true&select=id,district_ids`),
      ]);
      if (!workerRows?.length) return NextResponse.json({ error: "শ্রমিকের আবেদন পাওয়া যায়নি অথবা আগে যাচাই হয়েছে।" }, { status: 409 });
      if (!repRows?.length || !(repRows[0].district_ids || []).includes(workerRows[0].district_id)) {
        return NextResponse.json({ error: "নির্বাচিত প্রতিনিধি এই জেলার দায়িত্বে নেই।" }, { status: 400 });
      }
      const updated = await supabase(`worker_profiles?id=eq.${id}&verification_status=eq.pending`, {
        method: "PATCH",
        body: JSON.stringify({ verification_status: "verified", created_by_rep_id: repId, is_active: true }),
      });
      if (!updated?.length) return NextResponse.json({ error: "শ্রমিকের তথ্য পরিবর্তন হয়নি।" }, { status: 409 });
      return NextResponse.json({ success: true, record: updated[0] });
    }

    if (kind === "application" && ["accepted", "rejected"].includes(status)) {
      const applications = await supabase(`labor_job_applications?id=eq.${id}&status=eq.pending&select=id,job_id,worker_id`);
      if (!applications?.length) return NextResponse.json({ error: "আবেদনটি পাওয়া যায়নি অথবা আগে সিদ্ধান্ত হয়েছে।" }, { status: 409 });
      const application = applications[0];
      if (status === "rejected") {
        const updated = await supabase(`labor_job_applications?id=eq.${id}&status=eq.pending`, {
          method: "PATCH", body: JSON.stringify({ status: "rejected", updated_at: new Date().toISOString() }),
        });
        if (!updated?.length) return NextResponse.json({ error: "আবেদনটি পরিবর্তন হয়নি।" }, { status: 409 });
        return NextResponse.json({ success: true, application: updated[0] });
      }
      const [workers, jobs, accepted] = await Promise.all([
        supabase(`worker_profiles?id=eq.${application.worker_id}&verification_status=eq.verified&is_active=eq.true&select=id,district_id`),
        supabase(`labor_job_requests?id=eq.${application.job_id}&status=in.(reviewing,workers_found)&select=id,district_id,worker_count,assigned_rep_id,status`),
        supabase(`labor_job_applications?job_id=eq.${application.job_id}&status=eq.accepted&select=id`),
      ]);
      if (!workers?.length || !jobs?.length || !jobs[0].assigned_rep_id || workers[0].district_id !== jobs[0].district_id) {
        return NextResponse.json({ error: "যাচাইকৃত শ্রমিক ও প্রকাশিত দায়িত্বপ্রাপ্ত কাজের তথ্য মিলছে না।" }, { status: 409 });
      }
      if (accepted.length >= jobs[0].worker_count) return NextResponse.json({ error: "এই কাজের প্রয়োজনীয় শ্রমিক ইতিমধ্যে নির্ধারিত হয়েছে।" }, { status: 409 });
      const updated = await supabase(`labor_job_applications?id=eq.${id}&status=eq.pending`, {
        method: "PATCH", body: JSON.stringify({ status: "accepted", updated_at: new Date().toISOString() }),
      });
      if (!updated?.length) return NextResponse.json({ error: "আবেদনটি পরিবর্তন হয়নি।" }, { status: 409 });
      const acceptedCount = accepted.length + 1;
      const nextJobStatus = acceptedCount >= jobs[0].worker_count ? "assigned" : "workers_found";
      await supabase(`labor_job_requests?id=eq.${application.job_id}&status=in.(reviewing,workers_found)`, {
        method: "PATCH", body: JSON.stringify({ status: nextJobStatus, updated_at: new Date().toISOString() }),
      });
      return NextResponse.json({ success: true, application: updated[0], job_status: nextJobStatus });
    }

    let path;
    if (kind === "worker" && status === "rejected") {
      path = `worker_profiles?id=eq.${id}&verification_status=eq.pending`;
    } else if (kind === "job" && ["reviewing", "cancelled"].includes(status)) {
      path = `labor_job_requests?id=eq.${id}&status=eq.new`;
    } else {
      return NextResponse.json({ error: "অনুমোদিত পরিবর্তন নয়।" }, { status: 400 });
    }
    const field = kind === "worker" ? "verification_status" : "status";
    const updated = await supabase(path, { method: "PATCH", body: JSON.stringify({ [field]: status }) });
    if (!updated?.length) return NextResponse.json({ error: "তথ্যটি পাওয়া যায়নি অথবা আগে পরিবর্তন হয়েছে।" }, { status: 409 });
    return NextResponse.json({ success: true, record: updated[0] });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
