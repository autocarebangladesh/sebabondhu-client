import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\D/g, "");
  return /^8801\d{9}$/.test(digits) ? "0" + digits.slice(3) : digits;
};
async function db(path, options = {}) {
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const response = await fetch(URL + "/rest/v1/" + path, {
    ...options, cache: "no-store",
    headers: { apikey: key, ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: "Bearer " + key }), "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}
function serviceGroup(categoryName = "") {
  const name = categoryName.toLowerCase();
  if (name.includes("গাড়ি") || name.includes("বাইক")) return "vehicle";
  if (name.includes("পরিবহন") || name.includes("কৃষি")) return "transport_agriculture";
  if (name.includes("শ্রমিক")) return "labor";
  return "household";
}
export async function POST(request) {
  try {
    if (!(await consumePublicRateLimit(request, "confirm-completion:ip", "", 20, 3600))) return NextResponse.json({error:"অনেক বেশি অনুরোধ করা হয়েছে। পরে চেষ্টা করুন।"},{status:429});
    const body = await request.json();
    const code = String(body.booking_code || "").trim().toUpperCase();
    const phone = normalizePhone(body.phone);
    if (!/^SB-[A-Z0-9]{10}$/.test(code) || !/^01\d{9}$/.test(phone)) {
      return NextResponse.json({ error: "সঠিক বুকিং আইডি ও মোবাইল নম্বর দিন।" }, { status: 400 });
    }
    if (!(await consumePublicRateLimit(request, "confirm-completion:phone", phone, 5, 3600))) return NextResponse.json({error:"এই নম্বর থেকে এক ঘণ্টায় সর্বোচ্চ ৫টি অনুরোধ করা যাবে।"},{status:429});
    const bookings = await db("bookings?select=id,status,customer_phone,final_amount,assigned_provider_id,customer_confirmed_completion,service_types(name_bn,service_categories(name_bn))&booking_code=eq." + encodeURIComponent(code) + "&limit=1");
    const booking = bookings?.[0];
    if (!booking || normalizePhone(booking.customer_phone) !== phone) return NextResponse.json({ error: "বুকিং আইডি বা মোবাইল নম্বর মিলছে না।" }, { status: 404 });
    if (booking.status !== "completed") return NextResponse.json({ error: "সেবাদাতা কাজ সম্পন্ন করলে তবেই আপনি নিশ্চিত করতে পারবেন।" }, { status: 409 });
    if (!booking.assigned_provider_id) return NextResponse.json({ error: "এই বুকিংয়ে সেবাদাতা বরাদ্দ নেই। সেবাবন্ধু প্রতিনিধির সঙ্গে যোগাযোগ করুন।" }, { status: 409 });
    const amount = Number(booking.final_amount || 0);
    if (!Number.isFinite(amount) || amount <= 0) return NextResponse.json({ error: "চূড়ান্ত বিল এখনো নির্ধারণ করা হয়নি। সেবাবন্ধু প্রতিনিধির সঙ্গে যোগাযোগ করুন।" }, { status: 409 });
    const group = serviceGroup(booking.service_types?.service_categories?.name_bn || "");
    const rules = await db("commission_rules?select=commission_percent&service_group=eq." + group + "&is_active=eq.true&limit=1");
    if (!rules?.length) throw new Error("এই সেবার কমিশন নিয়ম পাওয়া যায়নি।");
    const percent = Number(rules[0].commission_percent);
    const existing = await db("commission_ledger?select=id&booking_id=eq." + booking.id + "&limit=1");
    if (!existing?.length) {
      const commission = Math.round(amount * percent) / 100;
      try {
        await db("commission_ledger", { method: "POST", body: JSON.stringify({ booking_id: booking.id, provider_id: booking.assigned_provider_id, gross_amount: amount, commission_percent: percent, commission_amount: commission, payment_status: "due" }) });
      } catch (error) {
        if (!String(error.message).toLowerCase().includes("duplicate") && !String(error.message).toLowerCase().includes("unique")) throw error;
      }
    }
    if (!booking.customer_confirmed_completion) {
      await db("bookings?id=eq." + booking.id + "&customer_confirmed_completion=eq.false", { method: "PATCH", body: JSON.stringify({ customer_confirmed_completion: true, updated_at: new Date().toISOString() }) });
    }
    return NextResponse.json({ success: true, message: "কাজ সম্পন্ন নিশ্চিত হয়েছে। ধন্যবাদ।" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "নিশ্চিত করা যায়নি।" }, { status: 503 });
  }
}
