import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
const ADMIN_EMAIL = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function admin(req) { const user = await getAuthenticatedUser(req); return user?.email?.toLowerCase() === ADMIN_EMAIL ? user : null; }
async function db(path, options = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, { ...options, cache: "no-store", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) } });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজে সমস্যা হয়েছে।");
  return data;
}
const phoneOk = value => /^01[3-9]\\d{8}$/.test(String(value || "").replace(/\\D/g, "").replace(/^880/, "0"));
export async function GET(req) {
  if (!(await admin(req))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [workers, orders, districts] = await Promise.all([
      db("company_workers?select=*&order=created_at.desc&limit=300"),
      db("company_work_orders?select=*,districts(district_name),company_work_assignments(id,worker_id,agreed_wage,attendance_status,work_status,wage_payment_status,paid_amount,company_workers(full_name,phone,work_type))&order=created_at.desc&limit=150"),
      db("districts?select=id,district_name&is_active=eq.true&order=district_name")
    ]);
    return NextResponse.json({ workers, orders, districts });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
export async function POST(req) {
  const user = await admin(req);
  if (!user) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    if (body.kind === "worker") {
      const name = String(body.full_name || "").trim(), phone = String(body.phone || "").replace(/\\D/g, "").replace(/^880/, "0");
      if (name.length < 2 || !phoneOk(phone) || !["general_laborer","helper","driver","construction_worker","electrician","plumber","cleaner","painter","other"].includes(body.work_type)) return NextResponse.json({ error: "নাম, সঠিক মোবাইল ও কাজের ধরন দিন।" }, { status: 400 });
      const rows = await db("company_workers", { method: "POST", body: JSON.stringify({ full_name: name, phone, work_type: body.work_type, district_id: body.district_id || null, upazila: body.upazila || null, village: body.village || null, daily_wage: body.daily_wage ? Number(body.daily_wage) : null, verification_status: "pending", notes: body.notes || null }) });
      return NextResponse.json({ worker: rows?.[0], message: "কর্মীর তথ্য যোগ হয়েছে; যাচাই বাকি।" });
    }
    const required = ["customer_name","customer_phone","address","work_type","work_description","work_date"];
    if (required.some(k => !String(body[k] || "").trim()) || !phoneOk(body.customer_phone) || !Number.isInteger(Number(body.workers_required)) || Number(body.workers_required) < 1 || Number(body.workers_required) > 100) return NextResponse.json({ error: "গ্রাহক, ফোন, ঠিকানা, কাজ, তারিখ ও লোকসংখ্যা সঠিকভাবে দিন।" }, { status: 400 });
    const rows = await db("company_work_orders", { method: "POST", body: JSON.stringify({ customer_name: body.customer_name.trim(), customer_phone: String(body.customer_phone).replace(/\\D/g, "").replace(/^880/, "0"), district_id: body.district_id || null, address: body.address.trim(), work_type: body.work_type, work_description: body.work_description.trim(), workers_required: Number(body.workers_required), work_date: body.work_date, estimated_days: Number(body.estimated_days || 1), assigned_officer_user_id: user.id, notes: body.notes || null }) });
    return NextResponse.json({ order: rows?.[0], message: "কাজের অর্ডার তৈরি হয়েছে। এখন গ্রাহকের সঙ্গে দর ঠিক করুন।" });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
export async function PATCH(req) {
  const user = await admin(req);
  if (!user) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json(), id = String(body.id || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "সঠিক অর্ডার নির্বাচন করুন।" }, { status: 400 });
    if (body.action === "quote") {
      const quote = Number(body.customer_quote), wage = Number(body.worker_wage_total), travel = Number(body.travel_cost || 0), other = Number(body.other_cost || 0);
      if (![quote,wage,travel,other].every(n => Number.isFinite(n) && n >= 0) || quote > 10000000 || wage + travel + other > quote) return NextResponse.json({ error: "গ্রাহকের চার্জ থেকে মজুরি ও খরচ বেশি হতে পারবে না।" }, { status: 400 });
      const rows = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({ customer_quote: quote, worker_wage_total: wage, travel_cost: travel, other_cost: other, quote_status: "sent", status: "quoted", updated_at: new Date().toISOString() }) });
      return NextResponse.json({ order: rows?.[0], message: "দরের প্রস্তাব সংরক্ষিত হয়েছে। গ্রাহকের সম্মতি নিয়ে অনুমোদন দিন।" });
    }
    if (body.action === "approve_quote") {
      const rows = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({ quote_status: "customer_approved", status: "approved", customer_approved_at: new Date().toISOString(), updated_at: new Date().toISOString() }) });
      return NextResponse.json({ order: rows?.[0], message: "গ্রাহকের সম্মতি নথিভুক্ত হয়েছে।" });
    }
    if (body.action === "assign") {
      const workerIds = Array.isArray(body.worker_ids) ? [...new Set(body.worker_ids)] : [];
      if (!workerIds.length || workerIds.length > 100) return NextResponse.json({ error: "কর্মী নির্বাচন করুন।" }, { status: 400 });
      const order = (await db("company_work_orders?id=eq." + id + "&select=id,workers_required,worker_wage_total,quote_status,status"))?.[0];
      if (!order || order.quote_status !== "customer_approved" || order.status === "cancelled") return NextResponse.json({ error: "গ্রাহকের অনুমোদিত অর্ডার ছাড়া কর্মী বরাদ্দ করা যাবে না।" }, { status: 409 });
      if (workerIds.length !== order.workers_required) return NextResponse.json({ error: "অর্ডারে যতজন কর্মী চাওয়া হয়েছে ঠিক ততজন নির্বাচন করুন।" }, { status: 400 });
      const workers = await db("company_workers?id=in.(" + workerIds.join(",") + ")&availability_status=eq.available&verification_status=eq.verified&select=id,daily_wage");
      if (workers.length !== workerIds.length) return NextResponse.json({ error: "নির্বাচিত সব কর্মী যাচাইকৃত ও ফাঁকা নেই।" }, { status: 409 });
      const perWorker = Number(order.worker_wage_total || 0) / workerIds.length;
      await db("company_work_assignments", { method: "POST", body: JSON.stringify(workerIds.map(worker_id => ({ work_order_id: id, worker_id, agreed_wage: perWorker }))) });
      await db("company_workers?id=in.(" + workerIds.join(",") + ")", { method: "PATCH", body: JSON.stringify({ availability_status: "assigned" }) });
      const updated = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({ status: "workers_assigned", updated_at: new Date().toISOString() }) });
      return NextResponse.json({ order: updated?.[0], message: "কর্মী বরাদ্দ হয়েছে।" });
    }
    if (body.action === "status") {
      const allowed = ["in_progress","completed","cancelled"];
      if (!allowed.includes(body.status)) return NextResponse.json({ error: "অবস্থা সঠিক নয়।" }, { status: 400 });
      const rows = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({ status: body.status, completed_at: body.status === "completed" ? new Date().toISOString() : null, updated_at: new Date().toISOString() }) });
      if (body.status === "completed") await db("company_workers?id=in.(" + (body.worker_ids || []).join(",") + ")", { method: "PATCH", body: JSON.stringify({ availability_status: "available" }) });
      return NextResponse.json({ order: rows?.[0], message: "অর্ডারের অবস্থা আপডেট হয়েছে।" });
    }
    if (body.action === "payment") {
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount <= 0 || !["customer_collection","worker_wage","travel","other_cost","refund"].includes(body.payment_type)) return NextResponse.json({ error: "পেমেন্টের তথ্য সঠিক নয়।" }, { status: 400 });
      const rows = await db("company_work_payments", { method: "POST", body: JSON.stringify({ work_order_id: id, payment_type: body.payment_type, amount, payment_method: body.payment_method || null, reference_note: body.reference_note || null, recorded_by: user.id }) });
      return NextResponse.json({ payment: rows?.[0], message: "পেমেন্ট হিসাব যোগ হয়েছে।" });
    }
    return NextResponse.json({ error: "অজানা কাজের ধরন।" }, { status: 400 });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
