import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

const ADMIN = "sastrading52@gmail.com";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function allowed(req) { const user = await getAuthenticatedUser(req); return user?.email?.toLowerCase() === ADMIN; }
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
    const [ledger, rules] = await Promise.all([
      db("commission_ledger?select=id,booking_id,provider_id,gross_amount,commission_percent,commission_amount,payment_status,settled_at,created_at,provider_profiles(business_name,contact_phone),bookings(booking_code,customer_name,customer_phone)&order=created_at.desc&limit=500"),
      db("commission_rules?select=id,service_group,commission_percent,is_active,updated_at&order=service_group"),
    ]);
    return NextResponse.json({ ledger, rules });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
export async function PATCH(req) {
  if (!(await allowed(req))) return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = String(body.payment_status || "");
    if (!/^[0-9a-f-]{36}$/i.test(id) || !["paid", "waived"].includes(status)) {
      return NextResponse.json({ error: "সঠিক কমিশন ও পেমেন্ট অবস্থা নির্বাচন করুন।" }, { status: 400 });
    }
    const rows = await db("commission_ledger?id=eq." + id + "&payment_status=eq.due", {
      method: "PATCH",
      body: JSON.stringify({ payment_status: status, settled_at: status === "paid" ? new Date().toISOString() : null }),
    });
    if (!rows?.length) return NextResponse.json({ error: "বকেয়া কমিশন পাওয়া যায়নি অথবা আগে নিষ্পত্তি হয়েছে।" }, { status: 409 });
    return NextResponse.json({ success: true, ledger: rows[0], message: status === "paid" ? "কমিশন পরিশোধিত হিসেবে চিহ্নিত হয়েছে।" : "কমিশন মওকুফ করা হয়েছে।" });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
