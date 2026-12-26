import { NextResponse } from "next/server";

const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
function cleanPhone(value) {
  const digits = String(value || "").replace(/\D/g, "");
  const phone = digits.startsWith("880") ? "0" + digits.slice(3) : digits;
  return /^01[3-9]\d{8}$/.test(phone) ? phone : null;
}
async function db(path, options = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...options, cache: "no-store",
    headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "অনুরোধ জমা হয়নি।");
  return data;
}
export async function GET() {\n  try {\n    const districts = await db("districts?select=id,district_name&is_active=eq.true&order=district_name");\n    return NextResponse.json({ districts });\n  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }\n}\n\nexport async function POST(req) {
  try {
    const body = await req.json();
    if (String(body.website || "").trim()) return NextResponse.json({ message: "অনুরোধ গ্রহণ করা হয়েছে।" });
    const phone = cleanPhone(body.customer_phone);
    const name = String(body.customer_name || "").trim();
    const address = String(body.address || "").trim();
    const description = String(body.work_description || "").trim();
    const type = String(body.work_type || "").trim();
    const workers = Number(body.workers_required);
    const days = Number(body.estimated_days || 1);
    const date = String(body.work_date || "");
    if (name.length < 2 || !phone || address.length < 5 || type.length < 2 || description.length < 8 ||
        !Number.isInteger(workers) || workers < 1 || workers > 100 || !Number.isFinite(days) || days <= 0 || days > 365 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < new Date().toISOString().slice(0,10)) {
      return NextResponse.json({ error: "নাম, সঠিক মোবাইল, ঠিকানা, কাজের বিবরণ, লোকসংখ্যা ও তারিখ সঠিকভাবে দিন।" }, { status: 400 });
    }
    const recent = await db("company_work_orders?customer_phone=eq." + encodeURIComponent(phone) + "&created_at=gte." + encodeURIComponent(new Date(Date.now()-60*60*1000).toISOString()) + "&select=id&limit=3");
    if (recent.length >= 3) return NextResponse.json({ error: "এই নম্বর থেকে আপাতত ৩টি অনুরোধ জমা হয়েছে। অফিসে যোগাযোগ করুন।" }, { status: 429 });
    const rows = await db("company_work_orders", { method: "POST", body: JSON.stringify({
      customer_name: name, customer_phone: phone, address, work_type: type, work_description: description,
      workers_required: workers, work_date: date, estimated_days: days, district_id: body.district_id || null,
      notes: "Customer website request; quote pending."
    }) });
    return NextResponse.json({ order_code: rows?.[0]?.order_code, message: "আপনার কাজের অনুরোধ জমা হয়েছে। সেবাবন্ধু অফিসার ফোন করে মজুরি ও অন্যান্য খরচ জানাবেন।" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "সার্ভারে সমস্যা হয়েছে।" }, { status: 503 });
  }
}
