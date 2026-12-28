import { NextResponse } from "next/server";
import { createHash } from "node:crypto";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";

export const runtime = "nodejs";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const normalizePhone = (value) => {
  const digits = String(value || "").replace(/\\D/g, "");
  return /^8801\\d{9}$/.test(digits) ? "0" + digits.slice(3) : digits;
};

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
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজে সমস্যা হয়েছে।");
  return data;
}

export async function POST(request) {
  try {
    if (!(await consumePublicRateLimit(request, "confirm-completion:ip", "", 20, 3600))) {
      return NextResponse.json({ error: "অনেক বেশি অনুরোধ করা হয়েছে। পরে চেষ্টা করুন।" }, { status: 429 });
    }
    const body = await request.json();
    const code = String(body.booking_code || "").trim().toUpperCase();
    const phone = normalizePhone(body.phone);
    const confirmationCode = String(body.confirmation_code || "").trim();
    if (!/^SB-[A-Z0-9]{10}$/.test(code) || !/^01\\d{9}$/.test(phone) || !/^\\d{8}$/.test(confirmationCode)) {
      return NextResponse.json({ error: "বুকিং আইডি, মোবাইল নম্বর ও ৮ সংখ্যার গোপন কোড সঠিকভাবে দিন।" }, { status: 400 });
    }
    if (!(await consumePublicRateLimit(request, "confirm-completion:phone", phone, 5, 3600))) {
      return NextResponse.json({ error: "এই নম্বর থেকে এক ঘণ্টায় সর্বোচ্চ ৫টি অনুরোধ করা যাবে।" }, { status: 429 });
    }
    const tokenHash = createHash("sha256").update(confirmationCode).digest("hex");
    const result = await db("rpc/confirm_booking_completion", {
      method: "POST",
      body: JSON.stringify({ p_booking_code: code, p_phone: phone, p_token_hash: tokenHash }),
    });
    if (result?.ok) {
      return NextResponse.json({ success: true, message: result.already_confirmed ? "এই কাজটি আগেই নিশ্চিত করা হয়েছে।" : "কাজ সম্পন্ন নিশ্চিত হয়েছে। ধন্যবাদ।" });
    }
    const errors = {
      not_found: [404, "বুকিং আইডি বা মোবাইল নম্বর মিলছে না।"],
      invalid_code: [403, "গোপন নিশ্চিতকরণ কোড সঠিক নয়।"],
      expired: [410, "গোপন কোডের মেয়াদ শেষ হয়েছে। প্রতিনিধির সঙ্গে যোগাযোগ করুন।"],
      not_completed: [409, "সেবাদাতা কাজ সম্পন্ন করলে তবেই নিশ্চিত করতে পারবেন।"],
      booking_incomplete: [409, "চূড়ান্ত বিল বা সেবাদাতার তথ্য অসম্পূর্ণ। প্রতিনিধির সঙ্গে যোগাযোগ করুন।"],
      commission_rule_missing: [409, "কমিশনের নিয়ম পাওয়া যায়নি। Admin-এর সঙ্গে যোগাযোগ করুন।"],
    };
    const [status, message] = errors[result?.reason] || [409, "এই বুকিং নিশ্চিত করা যায়নি।"];
    return NextResponse.json({ error: message }, { status });
  } catch (error) {
    return NextResponse.json({ error: error.message || "নিশ্চিত করা যায়নি।" }, { status: 503 });
  }
}
