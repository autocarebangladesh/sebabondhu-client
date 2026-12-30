import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function allowRequest(db: ReturnType<typeof createClient>, req: Request, scope: string, identity: string, limit: number, windowSeconds: number) {
  // Supabase Edge Functions are behind the Supabase gateway; use its normalized
  // client-IP header only. Never trust client-supplied forwarding headers.
  const ip = req.headers.get("x-real-ip")?.trim() || "unknown";
  const raw = [scope, ip, identity].join(":");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const keyHash = Array.from(new Uint8Array(digest)).map((v) => v.toString(16).padStart(2, "0")).join("");
  const { data, error } = await db.rpc("consume_public_api_rate_limit", {
    p_key_hash: keyHash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  return data === true;
}


const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const clean = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
const phoneDigits = (v: unknown) => String(v ?? "").replace(/\D/g, "");
const validPhone = (v: string) => /^(?:8801|01)\d{9}$/.test(phoneDigits(v));
const normalizePhone = (v: unknown) => {
  const digits = phoneDigits(v);
  if (/^8801\d{9}$/.test(digits)) return `0${digits.slice(3)}`;
  return digits;
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);
  try {
    const body = await req.json();
    const action = clean(body.action, 40);
    // Honeypot field: normal users leave this empty.
    if (clean(body.website, 200)) return json({ error: "অনুরোধ গ্রহণ করা যায়নি।" }, 400);
    const db = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
      { auth: { persistSession: false } },
    );
    if (!(await allowRequest(db, req, "labor-marketplace:ip", "", 120, 60))) return json({ error: "অনেক বেশি অনুরোধ করা হয়েছে। এক মিনিট পরে চেষ্টা করুন।" }, 429);

    if (action === "districts") {
      const { data, error } = await db.from("districts").select("id,district_name").eq("is_active", true).order("district_name");
      if (error) throw error;
      return json({ districts: data || [] });
    }

    if (action === "register_worker") {
      const full_name = clean(body.full_name, 100);
      const phone = normalizePhone(body.phone);
      if (!(await allowRequest(db, req, "labor-marketplace:register", phone, 3, 86400))) return json({ error: "এই নম্বর থেকে দিনে সর্বোচ্চ ৩টি শ্রমিক নিবন্ধনের অনুরোধ করা যাবে।" }, 429);
      const district_id = clean(body.district_id, 36);
      const upazila = clean(body.upazila, 100);
      const union_name = clean(body.union_name, 100);
      const village = clean(body.village, 120);
      const worker_type = clean(body.worker_type, 40);
      const skills = Array.isArray(body.skills) ? body.skills.map((x: unknown) => clean(x, 60)).filter(Boolean).slice(0, 12) : clean(body.skills, 500).split(",").map((x: string) => x.trim()).filter(Boolean).slice(0, 12);
      const wage = body.daily_wage_min === "" || body.daily_wage_min == null ? null : Number(body.daily_wage_min);
      const travel = Math.min(100, Math.max(0, Number(body.travel_radius_km) || 5));
      if (full_name.length < 2 || !validPhone(phone) || !/^[0-9a-f-]{36}$/i.test(district_id) || upazila.length < 2 ||
        !["daily_laborer", "agricultural_worker", "construction_worker"].includes(worker_type) ||
        (wage !== null && (!Number.isFinite(wage) || wage < 0 || wage > 100000))) {
        return json({ error: "নাম, সঠিক মোবাইল, জেলা, উপজেলা ও কাজের ধরন সঠিকভাবে দিন।" }, 400);
      }
      const { data: district } = await db.from("districts").select("id").eq("id", district_id).eq("is_active", true).maybeSingle();
      if (!district) return json({ error: "সঠিক জেলা নির্বাচন করুন।" }, 400);
      const { data: recent } = await db.from("worker_profiles").select("id").eq("phone", phone).limit(1);
      if (recent?.length) return json({ error: "এই নম্বরে আগে নিবন্ধন করা হয়েছে। প্রতিনিধি যাচাইয়ের জন্য যোগাযোগ করবেন।" }, 409);
      const { data, error } = await db.from("worker_profiles").insert({
        full_name, phone, district_id, upazila, union_name: union_name || null, village: village || null,
        worker_type, skills, daily_wage_min: wage, travel_radius_km: travel,
        registration_channel: "website", verification_status: "pending", is_active: true,
      }).select("id,verification_status").single();
      if (error) throw error;
      return json({ worker_id: data.id, status: data.verification_status, message: "নিবন্ধন গ্রহণ করা হয়েছে। যাচাই শেষে কাজের আবেদন করতে পারবেন।" }, 201);
    }

    if (action === "create_job") {
      const customer_name = clean(body.customer_name, 100);
      const customer_phone = normalizePhone(body.customer_phone);
      if (!(await allowRequest(db, req, "labor-marketplace:create-job", customer_phone, 3, 86400))) return json({ error: "এই নম্বর থেকে দিনে সর্বোচ্চ ৩টি কাজের বিজ্ঞপ্তি দেওয়া যাবে।" }, 429);
      const district_id = clean(body.district_id, 36);
      const upazila = clean(body.upazila, 100);
      const union_name = clean(body.union_name, 100);
      const village = clean(body.village, 120);
      const exact_location = clean(body.exact_location, 250);
      const worker_type = clean(body.worker_type, 40);
      const work_title = clean(body.work_title, 160);
      const work_details = clean(body.work_details, 2000);
      const worker_count = Number(body.worker_count);
      const wage_amount = body.wage_amount === "" || body.wage_amount == null ? null : Number(body.wage_amount);
      const work_date = clean(body.work_date, 10);
      const expected_days = body.expected_days === "" || body.expected_days == null ? null : Number(body.expected_days);
      if (customer_name.length < 2 || !validPhone(customer_phone) || !/^[0-9a-f-]{36}$/i.test(district_id) ||
        upazila.length < 2 || work_title.length < 5 || work_details.length < 5 ||
        !Number.isInteger(worker_count) || worker_count < 1 || worker_count > 500 ||
        !["daily_laborer", "agricultural_worker", "construction_worker"].includes(worker_type) ||
        !/^\d{4}-\d{2}-\d{2}$/.test(work_date) || new Date(work_date + "T00:00:00Z") < new Date(new Date().toISOString().slice(0,10) + "T00:00:00Z") ||
        (wage_amount !== null && (!Number.isFinite(wage_amount) || wage_amount < 0 || wage_amount > 1000000)) ||
        (expected_days !== null && (!Number.isFinite(expected_days) || expected_days <= 0 || expected_days > 365))) {
        return json({ error: "কাজের তথ্য, তারিখ, লোকসংখ্যা ও মজুরি সঠিকভাবে পূরণ করুন।" }, 400);
      }
      const { data: district } = await db.from("districts").select("id").eq("id", district_id).eq("is_active", true).maybeSingle();
      if (!district) return json({ error: "সঠিক জেলা নির্বাচন করুন।" }, 400);
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const { data: recentJobs } = await db.from("labor_job_requests").select("id").eq("customer_phone", customer_phone).gte("created_at", since).limit(3);
      if ((recentJobs?.length || 0) >= 3) return json({ error: "এই নম্বর থেকে আজ সর্বোচ্চ ৩টি কাজের বিজ্ঞপ্তি দেওয়া যাবে।" }, 429);
      const { data, error } = await db.from("labor_job_requests").insert({
        customer_name, customer_phone, district_id, upazila, union_name: union_name || null,
        village: village || null, exact_location: exact_location || null, worker_type, work_title,
        work_details, worker_count, wage_amount, wage_basis: "per_day", work_date,
        expected_days, booking_channel: "website", status: "new",
      }).select("id,job_code,status").single();
      if (error) throw error;
      return json({ job: data, message: "কাজের বিজ্ঞপ্তি জমা হয়েছে। প্রতিনিধি যাচাই করে প্রকাশ করবেন।" }, 201);
    }

    if (action === "list_jobs") {
      const district_id = clean(body.district_id, 36);
      let query = db.from("labor_job_requests")
        .select("id,job_code,work_title,work_details,worker_type,worker_count,wage_amount,wage_basis,work_date,expected_days,upazila,union_name,village,districts(district_name)")
        .in("status", ["reviewing", "workers_found"])
        .gte("work_date", new Date().toISOString().slice(0, 10))
        .order("created_at", { ascending: false }).limit(50);
      if (/^[0-9a-f-]{36}$/i.test(district_id)) query = query.eq("district_id", district_id);
      const { data, error } = await query;
      if (error) throw error;
      return json({ jobs: data || [] });
    }


    if (action === "confirm_job_completion") {
      const job_code = clean(body.job_code, 20).toUpperCase();
      const phone = normalizePhone(body.phone);
      if (!(await allowRequest(db, req, "labor-marketplace:confirm-completion", phone, 5, 3600))) {
        return json({ error: "এই নম্বর থেকে এক ঘণ্টায় সর্বোচ্চ ৫ বার কাজ সম্পন্ন নিশ্চিত করা যাবে।" }, 429);
      }
      if (!/^SL-[A-F0-9]{10}$/.test(job_code) || !validPhone(phone)) {
        return json({ error: "সঠিক কাজের আইডি ও মোবাইল নম্বর দিন।" }, 400);
      }
      const { data: job, error: lookupError } = await db.from("labor_job_requests")
        .select("id,job_code,customer_phone,status,customer_confirmed_completion,work_title,work_date,worker_count,districts(district_name)")
        .eq("job_code", job_code).maybeSingle();
      if (lookupError) throw lookupError;
      if (!job || normalizePhone(job.customer_phone) !== phone) return json({ error: "কাজের আইডি বা মোবাইল নম্বর মিলছে না।" }, 404);
      if (job.customer_confirmed_completion === true) {
        return json({ job: { job_code: job.job_code, status: job.status, work_title: job.work_title, work_date: job.work_date, worker_count: job.worker_count, district: job.districts?.district_name || "" }, message: "এই কাজের সম্পন্ন হওয়া আগেই নিশ্চিত করা হয়েছে।" });
      }
      if (!["assigned", "in_progress"].includes(job.status)) {
        return json({ error: "শ্রমিক নির্ধারিত হওয়ার পর কাজ সম্পন্ন নিশ্চিত করা যাবে।" }, 409);
      }
      const { data: updated, error: updateError } = await db.from("labor_job_requests")
        .update({ status: "completed", customer_confirmed_completion: true, updated_at: new Date().toISOString() })
        .eq("id", job.id).eq("customer_confirmed_completion", false).in("status", ["assigned", "in_progress"])
        .select("job_code,status").maybeSingle();
      if (updateError) throw updateError;
      if (!updated) return json({ error: "কাজের অবস্থা পরিবর্তিত হয়েছে। আবার অবস্থা দেখুন।" }, 409);
      return json({ job: { job_code: updated.job_code, status: updated.status, work_title: job.work_title, work_date: job.work_date, worker_count: job.worker_count, district: job.districts?.district_name || "" }, message: "ধন্যবাদ। কাজ সম্পন্ন নিশ্চিত হয়েছে; কমিশনের হিসাব স্বয়ংক্রিয়ভাবে তৈরি হবে।" });
    }

    if (action === "track_job") {
      const job_code = clean(body.job_code, 20).toUpperCase();
      const phone = normalizePhone(body.phone);
      if (!(await allowRequest(db, req, "labor-marketplace:track-job", "", 20, 3600))) return json({ error: "অনেকবার কাজের তথ্য খোঁজা হয়েছে। পরে চেষ্টা করুন।" }, 429);
      if (!/^SL-[A-F0-9]{10}$/.test(job_code) || !validPhone(phone)) {
        return json({ error: "সঠিক কাজের আইডি ও মোবাইল নম্বর দিন।" }, 400);
      }
      const { data, error } = await db.from("labor_job_requests")
        .select("job_code,customer_phone,status,work_title,work_date,worker_count,districts(district_name)")
        .eq("job_code", job_code).maybeSingle();
      if (error) throw error;
      if (!data || normalizePhone(data.customer_phone) !== phone) {
        return json({ error: "এই কাজের আইডি ও ফোন নম্বরের মিল পাওয়া যায়নি।" }, 404);
      }
      return json({ job: {
        job_code: data.job_code, status: data.status, work_title: data.work_title,
        work_date: data.work_date, worker_count: data.worker_count,
        district: data.districts?.district_name || "",
      } });
    }

    if (action === "apply_job") {
      return json({
        error: "শুধু মোবাইল নম্বর দিয়ে শ্রমিকের পরিচয় নিশ্চিত করা যায় না। নিরাপত্তার জন্য আপাতত প্রতিনিধি বা Owner Admin-এর মাধ্যমে আবেদন জমা দিন।",
        code: "REPRESENTATIVE_ASSISTANCE_REQUIRED",
      }, 403);
    }

    return json({ error: "অজানা অনুরোধ।" }, 400);
  } catch (_error) {
    return json({ error: "সাময়িক সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" }, 500);
  }
});
