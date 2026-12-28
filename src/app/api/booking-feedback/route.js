import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function db(path, options = {}) {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const key = secretKey || legacyServiceRoleKey;
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const r = await fetch(URL + "/rest/v1/" + path, { ...options, cache: "no-store", headers: { apikey: key, ...(secretKey ? {} : { Authorization: "Bearer " + legacyServiceRoleKey }), "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) } });
  const d = await r.json().catch(() => null);
  if (!r.ok) throw new Error(d?.message || "ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");
  return d;
}
const phone = value => String(value || "").replace(/\D/g, "").replace(/^880/, "0");
export async function POST(req) {
  try {
    if (!(await consumePublicRateLimit(req, "booking-feedback:ip", "", 20, 3600))) return NextResponse.json({error:"অনেক বেশি অনুরোধ করা হয়েছে। পরে চেষ্টা করুন।"},{status:429});
    const b = await req.json();
    const code = String(b.booking_code || "").trim().toUpperCase();
    const mobile = phone(b.phone);
    if (!(await consumePublicRateLimit(req, "booking-feedback:phone", mobile, 5, 3600))) return NextResponse.json({error:"এই নম্বর থেকে এক ঘণ্টায় সর্বোচ্চ ৫টি অনুরোধ করা যাবে।"},{status:429});
    if (!code || !/^01\d{9}$/.test(mobile)) return NextResponse.json({ error: "বুকিং কোড ও সঠিক মোবাইল নম্বর দিন।" }, { status: 400 });
    const rows = await db("bookings?booking_code=eq." + encodeURIComponent(code) + "&customer_phone=eq." + encodeURIComponent(mobile) + "&select=id,status,customer_confirmed_completion&limit=1");
    if (!rows?.length) return NextResponse.json({ error: "বুকিং কোড ও মোবাইল নম্বর মেলেনি।" }, { status: 404 });
    const booking = rows[0];
    if (b.type === "review") {
      const rating = Number(b.rating);
      const review_text = String(b.review_text || "").trim().slice(0, 1000);
      if (booking.status !== "completed" || !booking.customer_confirmed_completion) return NextResponse.json({ error: "কাজ সম্পন্ন নিশ্চিত হওয়ার পর রেটিং দেওয়া যাবে।" }, { status: 409 });
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) return NextResponse.json({ error: "১ থেকে ৫ স্টার নির্বাচন করুন।" }, { status: 400 });
      const saved = await db("booking_reviews", { method: "POST", body: JSON.stringify({ booking_id: booking.id, rating, review_text }) });
      return NextResponse.json({ message: "আপনার রেটিং জমা হয়েছে।", review: saved?.[0] }, { status: 201 });
    }
    if (b.type === "complaint") {
      const complaint_type = String(b.complaint_type || "other");
      const description = String(b.description || "").trim().slice(0, 2000);
      if (!["provider_behavior","work_quality","price","delay","safety","other"].includes(complaint_type) || description.length < 10) return NextResponse.json({ error: "অভিযোগের ধরন ও কমপক্ষে ১০ অক্ষরের বিবরণ দিন।" }, { status: 400 });
      const saved = await db("booking_complaints", { method: "POST", body: JSON.stringify({ booking_id: booking.id, complaint_type, description, contact_phone: mobile }) });
      return NextResponse.json({ message: "অভিযোগ জমা হয়েছে। প্রতিনিধি/অ্যাডমিন পর্যালোচনা করবেন।", complaint: saved?.[0] }, { status: 201 });
    }
    return NextResponse.json({ error: "অনুরোধের ধরন সঠিক নয়।" }, { status: 400 });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 503 }); }
}
