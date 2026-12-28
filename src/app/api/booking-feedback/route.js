import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";

export const runtime = "nodejs";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function db(path, options = {}) {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const key = secretKey || legacyKey;
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const response = await fetch(URL + "/rest/v1/" + path, {
    ...options,
    cache: "no-store",
    headers: {
      apikey: key,
      ...(secretKey ? {} : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}
const phone = value => String(value || "").replace(/\\D/g, "").replace(/^880/, "0");

export async function POST(req) {
  try {
    if (!(await consumePublicRateLimit(req, "booking-feedback:ip", "", 20, 3600))) {
      return NextResponse.json({ error: "অনেক বেশি অনুরোধ করা হয়েছে। পরে চেষ্টা করুন।" }, { status: 429 });
    }
    const body = await req.json();
    const code = String(body.booking_code || "").trim().toUpperCase();
    const mobile = phone(body.phone);
    const confirmationCode = String(body.confirmation_code || "").trim();
    if (!/^SB-[A-Z0-9]{10}$/.test(code) || !/^01\\d{9}$/.test(mobile) || !/^\\d{8}$/.test(confirmationCode)) {
      return NextResponse.json({ error: "বুকিং কোড, মোবাইল নম্বর ও ৮ সংখ্যার গোপন কোড দিন।" }, { status: 400 });
    }
    if (!(await consumePublicRateLimit(req, "booking-feedback:phone", mobile, 5, 3600))) {
      return NextResponse.json({ error: "এই নম্বর থেকে এক ঘণ্টায় সর্বোচ্চ ৫টি অনুরোধ করা যাবে।" }, { status: 429 });
    }
    const rows = await db("bookings?booking_code=eq." + encodeURIComponent(code) + "&select=id,status,customer_phone,customer_confirmed_completion&limit=1");
    if (!rows?.length || phone(rows[0].customer_phone) !== mobile) {
      return NextResponse.json({ error: "বুকিং কোড ও মোবাইল নম্বর মেলেনি।" }, { status: 404 });
    }
    const booking = rows[0];
    const tokenHash = createHash("sha256").update(confirmationCode).digest("hex");
    const tokens = await db("booking_completion_tokens?select=id,consumed_at&booking_id=eq." + booking.id + "&token_hash=eq." + tokenHash + "&expires_at=gt." + encodeURIComponent(new Date().toISOString()) + "&limit=1");
    if (!tokens?.length) {
      return NextResponse.json({ error: "গোপন নিশ্চিতকরণ কোড সঠিক নয় বা মেয়াদ শেষ হয়েছে।" }, { status: 403 });
    }
    if (body.type === "review") {
      const rating = Number(body.rating);
      const reviewText = String(body.review_text || "").trim().slice(0, 1000);
      if (booking.status !== "completed" || !booking.customer_confirmed_completion || !tokens[0].consumed_at) {
        return NextResponse.json({ error: "কাজ সম্পন্ন নিশ্চিত করার পর রেটিং দেওয়া যাবে।" }, { status: 409 });
      }
      if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        return NextResponse.json({ error: "১ থেকে ৫ স্টার নির্বাচন করুন।" }, { status: 400 });
      }
      const saved = await db("booking_reviews", { method: "POST", body: JSON.stringify({ booking_id: booking.id, rating, review_text: reviewText }) });
      return NextResponse.json({ message: "আপনার রেটিং জমা হয়েছে।", review: saved?.[0] }, { status: 201 });
    }
    if (body.type === "complaint") {
      const complaintType = String(body.complaint_type || "other");
      const description = String(body.description || "").trim().slice(0, 2000);
      if (!["provider_behavior", "work_quality", "price", "delay", "safety", "other"].includes(complaintType) || description.length < 10) {
        return NextResponse.json({ error: "অভিযোগের ধরন ও কমপক্ষে ১০ অক্ষরের বিবরণ দিন।" }, { status: 400 });
      }
      const saved = await db("booking_complaints", {
        method: "POST",
        body: JSON.stringify({ booking_id: booking.id, complaint_type: complaintType, description, contact_phone: mobile }),
      });
      return NextResponse.json({ message: "অভিযোগ জমা হয়েছে। প্রতিনিধি/অ্যাডমিন পর্যালোচনা করবেন।", complaint: saved?.[0] }, { status: 201 });
    }
    return NextResponse.json({ error: "অনুরোধের ধরন সঠিক নয়।" }, { status: 400 });
  } catch (error) {
    return NextResponse.json({ error: error.message || "অনুরোধ জমা হয়নি।" }, { status: 503 });
  }
}
