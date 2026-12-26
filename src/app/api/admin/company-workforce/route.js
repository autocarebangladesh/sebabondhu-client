import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

const ADMIN_EMAIL = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const WORKER_TYPES = ["general_laborer","helper","driver","construction_worker","electrician","plumber","cleaner","painter","other"];
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function admin(req) {
  const user = await getAuthenticatedUser(req);
  return user?.email?.toLowerCase() === ADMIN_EMAIL ? user : null;
}
async function db(path, options = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...options, cache: "no-store",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজে সমস্যা হয়েছে।");
  return data;
}
function cleanPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const normalized = digits.startsWith("880") ? "0" + digits.slice(3) : digits;
  return /^01[3-9]\d{8}$/.test(normalized) ? normalized : null;
}
function validId(value) { return UUID.test(String(value || "")); }

export async function GET(req) {
  if (!(await admin(req))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [workers, orders, districts, payments] = await Promise.all([
      db("company_workers?select=*&order=created_at.desc&limit=500"),
      db("company_work_orders?select=*,districts(district_name),company_work_assignments(id,worker_id,agreed_wage,attendance_status,work_status,wage_payment_status,paid_amount,paid_at,company_workers(full_name,phone,work_type))&order=created_at.desc&limit=250"),
      db("districts?select=id,district_name&is_active=eq.true&order=district_name"),
      db("company_work_payments?select=*&order=created_at.desc&limit=500")
    ]);
    return NextResponse.json({ workers, orders, districts, payments });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}

export async function POST(req) {
  const user = await admin(req);
  if (!user) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    if (body.kind === "worker") {
      const name = String(body.full_name || "").trim();
      const phone = cleanPhone(body.phone);
      if (name.length < 2 || !phone || !WORKER_TYPES.includes(body.work_type)) return NextResponse.json({ error: "নাম, সঠিক মোবাইল ও কাজের ধরন দিন।" }, { status: 400 });
      const existing = await db("company_workers?phone=eq." + encodeURIComponent(phone) + "&select=id&limit=1");
      if (existing.length) return NextResponse.json({ error: "এই মোবাইল নম্বরে কর্মী আগে থেকেই নিবন্ধিত।" }, { status: 409 });
      const rows = await db("company_workers", { method: "POST", body: JSON.stringify({
        full_name: name, phone, work_type: body.work_type, district_id: validId(body.district_id) ? body.district_id : null,
        upazila: String(body.upazila || "").trim() || null, village: String(body.village || "").trim() || null,
        daily_wage: body.daily_wage === "" || body.daily_wage == null ? null : Number(body.daily_wage),
        verification_status: "pending", notes: String(body.notes || "").trim() || null
      }) });
      return NextResponse.json({ worker: rows?.[0], message: "কর্মীর তথ্য যোগ হয়েছে; যাচাই বাকি।" });
    }
    const phone = cleanPhone(body.customer_phone);
    const required = ["customer_name","address","work_type","work_description","work_date"];
    if (!phone || required.some(k => !String(body[k] || "").trim()) || !Number.isInteger(Number(body.workers_required)) || Number(body.workers_required) < 1 || Number(body.workers_required) > 100 || !(Number(body.estimated_days || 1) > 0)) {
      return NextResponse.json({ error: "গ্রাহক, সঠিক ফোন, ঠিকানা, কাজ, তারিখ, লোকসংখ্যা ও দিনের হিসাব দিন।" }, { status: 400 });
    }
    const rows = await db("company_work_orders", { method: "POST", body: JSON.stringify({
      customer_name: String(body.customer_name).trim(), customer_phone: phone, district_id: validId(body.district_id) ? body.district_id : null,
      address: String(body.address).trim(), work_type: String(body.work_type).trim(), work_description: String(body.work_description).trim(),
      workers_required: Number(body.workers_required), work_date: body.work_date, estimated_days: Number(body.estimated_days || 1),
      assigned_officer_user_id: user.id, notes: String(body.notes || "").trim() || null
    }) });
    return NextResponse.json({ order: rows?.[0], message: "কাজের অর্ডার তৈরি হয়েছে। এখন গ্রাহকের সঙ্গে দর ঠিক করুন।" });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}

export async function PATCH(req) {
  const user = await admin(req);
  if (!user) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    const id = String(body.id || "");
    if (!validId(id)) return NextResponse.json({ error: "সঠিক অর্ডার নির্বাচন করুন।" }, { status: 400 });

    if (body.action === "quote") {
      const quote = Number(body.customer_quote), wage = Number(body.worker_wage_total), travel = Number(body.travel_cost || 0), other = Number(body.other_cost || 0);
      if (![quote,wage,travel,other].every(n => Number.isFinite(n) && n >= 0) || quote > 10000000 || wage + travel + other > quote) {
        return NextResponse.json({ error: "গ্রাহকের চার্জ থেকে মজুরি ও খরচ বেশি হতে পারবে না।" }, { status: 400 });
      }
      const rows = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({
        customer_quote: quote, worker_wage_total: wage, travel_cost: travel, other_cost: other,
        quote_status: "sent", status: "quoted", updated_at: new Date().toISOString()
      }) });
      return NextResponse.json({ order: rows?.[0], message: "দরের প্রস্তাব সংরক্ষিত হয়েছে। গ্রাহককে জানিয়ে সম্মতি নিন।" });
    }

    if (body.action === "approve_quote") {
      const rows = await db("company_work_orders?id=eq." + id + "&quote_status=eq.sent", { method: "PATCH", body: JSON.stringify({
        quote_status: "customer_approved", status: "approved", customer_approved_at: new Date().toISOString(), updated_at: new Date().toISOString()
      }) });
      if (!rows.length) return NextResponse.json({ error: "আগে দর পাঠান; এরপর গ্রাহকের সম্মতি নথিভুক্ত করুন।" }, { status: 409 });
      return NextResponse.json({ order: rows[0], message: "গ্রাহকের সম্মতি নথিভুক্ত হয়েছে।" });
    }

    if (body.action === "reject_quote") {
      const rows = await db("company_work_orders?id=eq." + id + "&quote_status=eq.sent", { method: "PATCH", body: JSON.stringify({
        quote_status: "customer_rejected", status: "new", updated_at: new Date().toISOString()
      }) });
      return NextResponse.json({ order: rows?.[0], message: "দরের প্রস্তাব প্রত্যাখ্যান হিসেবে নথিভুক্ত হয়েছে।" });
    }

    if (body.action === "assign") {
      const workerIds = Array.isArray(body.worker_ids) ? [...new Set(body.worker_ids.map(String))] : [];
      if (!workerIds.length || workerIds.length > 100 || workerIds.some(x => !validId(x))) return NextResponse.json({ error: "সঠিক কর্মী নির্বাচন করুন।" }, { status: 400 });
      const order = (await db("company_work_orders?id=eq." + id + "&select=id,workers_required,worker_wage_total,quote_status,status"))?.[0];
      if (!order || order.quote_status !== "customer_approved" || order.status !== "approved") return NextResponse.json({ error: "গ্রাহকের অনুমোদিত অর্ডার ছাড়া কর্মী বরাদ্দ করা যাবে না।" }, { status: 409 });
      if (workerIds.length !== order.workers_required) return NextResponse.json({ error: "অর্ডারে যতজন কর্মী চাওয়া হয়েছে ঠিক ততজন নির্বাচন করুন।" }, { status: 400 });
      const workers = await db("company_workers?id=in.(" + workerIds.join(",") + ")&availability_status=eq.available&verification_status=eq.verified&select=id");
      if (workers.length !== workerIds.length) return NextResponse.json({ error: "নির্বাচিত সব কর্মী যাচাইকৃত ও ফাঁকা নেই।" }, { status: 409 });
      const perWorker = Number(order.worker_wage_total || 0) / workerIds.length;
      await db("company_work_assignments", { method: "POST", body: JSON.stringify(workerIds.map(worker_id => ({ work_order_id: id, worker_id, agreed_wage: perWorker }))) });
      await db("company_workers?id=in.(" + workerIds.join(",") + ")", { method: "PATCH", body: JSON.stringify({ availability_status: "assigned", updated_at: new Date().toISOString() }) });
      const updated = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({ status: "workers_assigned", updated_at: new Date().toISOString() }) });
      return NextResponse.json({ order: updated?.[0], message: "কর্মী বরাদ্দ হয়েছে।" });
    }

    if (body.action === "attendance" || body.action === "assignment_status" || body.action === "pay_worker") {
      const assignmentId = String(body.assignment_id || "");
      if (!validId(assignmentId)) return NextResponse.json({ error: "কর্মী বরাদ্দ নির্বাচন করুন।" }, { status: 400 });
      const assignment = (await db("company_work_assignments?id=eq." + assignmentId + "&work_order_id=eq." + id + "&select=*"))?.[0];
      if (!assignment) return NextResponse.json({ error: "এই কাজের কর্মী বরাদ্দ পাওয়া যায়নি।" }, { status: 404 });
      if (body.action === "attendance") {
        if (!["present","absent"].includes(body.attendance_status)) return NextResponse.json({ error: "হাজিরার অবস্থা সঠিক নয়।" }, { status: 400 });
        const rows = await db("company_work_assignments?id=eq." + assignmentId, { method: "PATCH", body: JSON.stringify({ attendance_status: body.attendance_status }) });
        return NextResponse.json({ assignment: rows?.[0], message: "হাজিরা সংরক্ষণ হয়েছে।" });
      }
      if (body.action === "assignment_status") {
        if (!["started","completed","cancelled"].includes(body.work_status)) return NextResponse.json({ error: "কাজের অবস্থা সঠিক নয়।" }, { status: 400 });
        const rows = await db("company_work_assignments?id=eq." + assignmentId, { method: "PATCH", body: JSON.stringify({ work_status: body.work_status }) });
        return NextResponse.json({ assignment: rows?.[0], message: "কর্মীর কাজের অবস্থা আপডেট হয়েছে।" });
      }
      const amount = Number(body.amount);
      const remaining = Math.max(0, Number(assignment.agreed_wage) - Number(assignment.paid_amount));
      if (!Number.isFinite(amount) || amount <= 0 || amount > remaining) return NextResponse.json({ error: "পরিশোধের টাকা বাকি মজুরির বেশি বা শূন্য হতে পারবে না।" }, { status: 400 });
      const totalPaid = Number(assignment.paid_amount) + amount;
      const paidRows = await db("company_work_assignments?id=eq." + assignmentId, { method: "PATCH", body: JSON.stringify({
        paid_amount: totalPaid, wage_payment_status: totalPaid >= Number(assignment.agreed_wage) ? "paid" : "unpaid",
        paid_at: totalPaid >= Number(assignment.agreed_wage) ? new Date().toISOString() : null
      }) });
      await db("company_work_payments", { method: "POST", body: JSON.stringify({
        work_order_id: id, payment_type: "worker_wage", amount, payment_method: body.payment_method || null,
        reference_note: "কর্মী বরাদ্দ ID: " + assignmentId, recorded_by: user.id
      }) });
      return NextResponse.json({ assignment: paidRows?.[0], message: "কর্মীর মজুরি পরিশোধের হিসাব যোগ হয়েছে।" });
    }

    if (body.action === "record_confirmation") {
      const method = body.method;
      if (!["phone","in_person","whatsapp"].includes(method)) return NextResponse.json({ error: "গ্রাহকের সম্মতির মাধ্যম নির্বাচন করুন।" }, { status: 400 });
      const note = String(body.note || "").trim();
      if (note.length < 5) return NextResponse.json({ error: "গ্রাহকের সম্মতির সংক্ষিপ্ত নোট লিখুন।" }, { status: 400 });
      const rows = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({
        customer_confirmed_at: new Date().toISOString(), customer_confirmation_method: method,
        customer_confirmation_note: note, updated_at: new Date().toISOString()
      }) });
      return NextResponse.json({ order: rows?.[0], message: "গ্রাহকের সম্মতি রেকর্ড হয়েছে।" });
    }

    if (body.action === "status") {
      if (body.status === "completed") {
        const order = (await db("company_work_orders?id=eq." + id + "&select=id,customer_confirmed_at"))?.[0];
        if (!order?.customer_confirmed_at) return NextResponse.json({ error: "কাজ শেষ করার আগে গ্রাহকের কাজ সম্পন্ন হওয়ার সম্মতি নথিভুক্ত করুন।" }, { status: 409 });
        const assignments = await db("company_work_assignments?work_order_id=eq." + id + "&select=id,work_status");
        if (!assignments.length || assignments.some(a => a.work_status !== "completed")) return NextResponse.json({ error: "সব বরাদ্দকৃত কর্মীর কাজ সম্পন্ন হিসেবে চিহ্নিত করুন।" }, { status: 409 });
      } else if (!["in_progress","cancelled"].includes(body.status)) {
        return NextResponse.json({ error: "অবস্থা সঠিক নয়।" }, { status: 400 });
      }
      const rows = await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({
        status: body.status, completed_at: body.status === "completed" ? new Date().toISOString() : null, updated_at: new Date().toISOString()
      }) });
      if (["completed","cancelled"].includes(body.status)) {
        const assignments = await db("company_work_assignments?work_order_id=eq." + id + "&select=worker_id");
        const workerIds = assignments.map(a => a.worker_id).filter(validId);
        if (workerIds.length) await db("company_workers?id=in.(" + workerIds.join(",") + ")", { method: "PATCH", body: JSON.stringify({ availability_status: "available", updated_at: new Date().toISOString() }) });
      }
      return NextResponse.json({ order: rows?.[0], message: "অর্ডারের অবস্থা আপডেট হয়েছে।" });
    }

    if (body.action === "payment") {
      const amount = Number(body.amount);
      if (!Number.isFinite(amount) || amount <= 0 || !["customer_collection","travel","other_cost","refund"].includes(body.payment_type)) return NextResponse.json({ error: "পেমেন্টের তথ্য সঠিক নয়।" }, { status: 400 });
      const order = (await db("company_work_orders?id=eq." + id + "&select=id,customer_quote,payment_status"))?.[0];
      if (!order) return NextResponse.json({ error: "অর্ডার পাওয়া যায়নি।" }, { status: 404 });
      if (body.payment_type === "customer_collection") {
        const prior = await db("company_work_payments?work_order_id=eq." + id + "&payment_type=eq.customer_collection&select=amount");
        const collectedBefore = prior.reduce((sum, item) => sum + Number(item.amount), 0);
        if (collectedBefore + amount > Number(order.customer_quote || 0)) return NextResponse.json({ error: "গ্রাহকের নির্ধারিত মোট চার্জের বেশি আদায় করা যাবে না।" }, { status: 400 });
      }
      const rows = await db("company_work_payments", { method: "POST", body: JSON.stringify({
        work_order_id: id, payment_type: body.payment_type, amount, payment_method: body.payment_method || null,
        reference_note: String(body.reference_note || "").trim() || null, recorded_by: user.id
      }) });
      if (body.payment_type === "customer_collection") {
        const payments = await db("company_work_payments?work_order_id=eq." + id + "&payment_type=eq.customer_collection&select=amount");
        const collected = payments.reduce((sum, p) => sum + Number(p.amount), 0);
        const status = collected >= Number(order.customer_quote || 0) ? "paid" : "partial";
        await db("company_work_orders?id=eq." + id, { method: "PATCH", body: JSON.stringify({ payment_status: status, payment_method: body.payment_method || null, updated_at: new Date().toISOString() }) });
      }
      return NextResponse.json({ payment: rows?.[0], message: "পেমেন্ট হিসাব যোগ হয়েছে।" });
    }

    return NextResponse.json({ error: "অজানা কাজের ধরন।" }, { status: 400 });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
