import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";

const ADMIN_EMAIL = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";

async function requireAdmin() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.email || session.user.email.toLowerCase() !== ADMIN_EMAIL) return null;
  return session;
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

export async function GET() {
  if (!(await requireAdmin())) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [workers, jobs] = await Promise.all([
      supabase("worker_profiles?select=id,full_name,phone,worker_type,district_id,upazila,union_name,village,skills,daily_wage_min,verification_status,created_at,districts(district_name)&verification_status=eq.pending&order=created_at.desc"),
      supabase("labor_job_requests?select=id,job_code,customer_name,customer_phone,worker_type,work_title,work_details,worker_count,wage_amount,work_date,upazila,union_name,village,status,created_at,districts(district_name)&status=eq.new&order=created_at.desc"),
    ]);
    return NextResponse.json({ workers, jobs });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}

export async function PATCH(request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await request.json();
    const id = String(body.id || "");
    const kind = String(body.kind || "");
    const status = String(body.status || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "সঠিক আইডি দিন।" }, { status: 400 });

    let path;
    if (kind === "worker" && ["verified", "rejected"].includes(status)) {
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
