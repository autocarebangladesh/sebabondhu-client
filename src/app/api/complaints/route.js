import { NextResponse } from "next/server";

const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const TYPES = new Set(["provider_behavior", "work_quality", "price", "delay", "safety", "other"]);
const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\\D/g, "");
  if (/^8801\\d{9}$/.test(digits)) return "0" + digits.slice(2);
  return digits;
};

async function db(path, options = {}) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const response = await fetch(URL + "/rest/v1/" + path, {
    ...options,
    cache: "no-store",
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}

export async function POST(request) {
  try {
    const body = await request.json();
    if (String(body.website || "").trim()) return NextResponse.json({ message: "অভিযোগ গ্রহণ করা হয়েছে।" }, { status: 201 });
    const bookingCode = String(body.booking_code || "").trim().toUpperCase();
    const phone = normalizePhone(body.contact_phone);
    const type = String(body.complaint_type || "");
    const description = String(body.description || "").trim().slice(0, 2000);
    if (!/^SB-[A-Z0-9]{6,16}$/.test(bookingCode) || !/^01\\d{9}$/.test(phone) || !TYPES.has(type) || description.length < 10) {
      return NextResponse.json({ error: "বুকিং আইডি, সঠিক মোবাইল, অভিযোগের ধরন এবং কমপক্ষে ১০ অক্ষরের বিবরণ দিন।" }, { status: 400 });
    }
    const bookings = await db("bookings?select=id,customer_phone&booking_code=eq." + encodeURIComponent(bookingCode) + "&limit=1");
    if (!bookings?.length || normalizePhone(bookings[0].customer_phone) !== phone) {
      return NextResponse.json({ error: "বুকিং আইডি বা মোবাইল নম্বর মিলছে না।" }, { status: 404 });
    }
    const recent = await db("booking_complaints?select=id&booking_id=eq." + bookings[0].id + "&created_at=gte." + encodeURIComponent(new Date(Date.now() - 10 * 60 * 1000).toISOString()) + "&limit=1");
    if (recent?.length) return NextResponse.json({ error: "এই বুকিংয়ের জন্য সম্প্রতি একটি অভিযোগ জমা হয়েছে। পরে আবার চেষ্টা করুন।" }, { status: 429 });
    const rows = await db("booking_complaints", {
      method: "POST",
      body: JSON.stringify({ booking_id: bookings[0].id, complaint_type: type, description, contact_phone: phone, status: "new" }),
    });
    return NextResponse.json({ success: true, message: "আপনার অভিযোগ জমা হয়েছে। সেবাবন্ধু প্রতিনিধি বিষয়টি পর্যালোচনা করবেন।", complaint_id: rows?.[0]?.id }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "অভিযোগ জমা দেওয়া যায়নি।" }, { status: 503 });
  }
}
