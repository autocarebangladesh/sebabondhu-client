import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

const ADMIN = "sastrading52@gmail.com";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function allowed(req) {
  const user = await getAuthenticatedUser(req);
  return user?.email?.toLowerCase() === ADMIN ? user : null;
}
async function db(path, options = {}) {
  const key = (process.env.SUPABASE_SECRET_KEY || (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY));
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const response = await fetch(URL + "/rest/v1/" + path, {
    ...options, cache: "no-store",
    headers: { apikey: key, ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: "Bearer " + key }), "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}
export async function GET(req) {
  if (!(await allowed(req))) return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [serviceLedger, bookings, repLedger, reps, workPayments, workOrders, entries, districts] = await Promise.all([
      db("commission_ledger?select=id,booking_id,commission_amount,payment_status,settled_at,created_at&order=created_at.desc&limit=5000"),
      db("bookings?select=id,district_id,customer_confirmed_completion,final_amount&limit=5000"),
      db("representative_commission_ledger?select=id,representative_id,reference_type,reference_id,commission_amount,payment_status,settled_at,created_at&order=created_at.desc&limit=5000"),
      db("representatives?select=id,district_ids,full_name,is_active&limit=2000"),
      db("company_work_payments?select=id,work_order_id,payment_type,amount,paid_at,created_at&order=created_at.desc&limit=5000"),
      db("company_work_orders?select=id,district_id,status,completed_at&limit=5000"),
      db("company_finance_entries?select=*,districts(district_name)&order=entry_date.desc,created_at.desc&limit=5000"),
      db("districts?select=id,district_name&order=district_name"),
    ]);
    const bookingMap = new Map(bookings.map(x => [x.id, x]));
    const repMap = new Map(reps.map(x => [x.id, x]));
    const workMap = new Map(workOrders.map(x => [x.id, x]));
    const serviceIncome = serviceLedger.filter(x => x.payment_status === "paid" && x.settled_at).map(x => {
      const booking = bookingMap.get(x.booking_id);
      return { id: x.id, amount: Number(x.commission_amount || 0), date: x.settled_at, district_id: booking?.district_id || null, source: "সার্ভিস কমিশন" };
    });
    const representativeExpense = repLedger.filter(x => x.payment_status === "paid" && x.settled_at).map(x => {
      const rep = repMap.get(x.representative_id);
      return { id: x.id, amount: Number(x.commission_amount || 0), date: x.settled_at, district_id: bookingMap.get(x.reference_id)?.district_id || (rep?.district_ids?.length === 1 ? rep.district_ids[0] : null), source: "প্রতিনিধি কমিশন" };
    });
    const workforce = workPayments.map(x => {
      const order = workMap.get(x.work_order_id);
      const type = x.payment_type;
      const amount = Number(x.amount || 0);
      const isIncome = type === "customer_collection";
      const isExpense = ["worker_wage", "travel", "other_cost", "refund"].includes(type);
      return { id: x.id, amount, date: x.paid_at || x.created_at, district_id: order?.district_id || null, payment_type: type, income: isIncome, expense: isExpense };
    }).filter(x => x.income || x.expense);
    return NextResponse.json({ serviceIncome, representativeExpense, workforce, entries, districts, representatives: reps });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
export async function POST(req) {
  const user = await allowed(req);
  if (!user) return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    const allowedTypes = ["shop_ad_income", "sponsor_income", "transport_income", "other_income", "other_expense"];
    const entry_type = String(body.entry_type || "");
    const amount = Number(body.amount);
    const entry_date = String(body.entry_date || "");
    const district_id = body.district_id ? String(body.district_id) : null;
    const reference_note = String(body.reference_note || "").trim().slice(0, 500);
    if (!allowedTypes.includes(entry_type) || !Number.isFinite(amount) || amount <= 0 || amount > 1000000000 || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(entry_date)) {
      return NextResponse.json({ error: "আয়ের ধরন, টাকার পরিমাণ ও তারিখ সঠিকভাবে দিন।" }, { status: 400 });
    }
    if (district_id && !/^[0-9a-f-]{36}$/i.test(district_id)) return NextResponse.json({ error: "জেলা নির্বাচন সঠিক নয়।" }, { status: 400 });
    const rows = await db("company_finance_entries", { method: "POST", body: JSON.stringify({ entry_type, amount, entry_date, district_id, reference_note: reference_note || null, recorded_by: user.id }) });
    return NextResponse.json({ success: true, entry: rows?.[0], message: "আয়/ব্যয়ের রেকর্ড সংরক্ষণ হয়েছে।" }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
