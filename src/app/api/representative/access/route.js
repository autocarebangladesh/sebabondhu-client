import { NextResponse } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { getAuthenticatedUser } from "@/lib/auth";
import { trustedClientIp } from "@/lib/public-rate-limit";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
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
function claims(req) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  try { return JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")); } catch { return null; }
}
export async function POST(req) {
  try {
    const user = await getAuthenticatedUser(req);
    const email = user?.email?.toLowerCase();
    const jwt = claims(req);
    if (!email || !jwt?.session_id || jwt.sub !== user.id) return NextResponse.json({ error: "আবার লগইন করুন।" }, { status: 401 });
    const reps = await db("representatives?email=eq." + encodeURIComponent(email) + "&select=id,access_code_hash,is_active&limit=1");
    const rep = reps?.[0];
    if (!rep) return NextResponse.json({ is_representative: false, authorized: true });
    if (!rep.is_active) return NextResponse.json({ error: "আপনার অফিসার অ্যাকাউন্ট Admin বন্ধ করেছেন। এই অ্যাকাউন্ট দিয়ে অফিসার Dashboard-এ প্রবেশ করা যাবে না।" }, { status: 403 });
    if (!rep.access_code_hash) return NextResponse.json({ error: "আপনার Access Code এখনো Admin তৈরি করেননি। Admin-এর সঙ্গে যোগাযোগ করুন।", code: "ACCESS_CODE_NOT_ISSUED" }, { status: 403 });
    const body = await req.json().catch(() => ({}));
    const code = String(body.access_code || "").trim().toUpperCase();
    if (!code) return NextResponse.json({ error: "Admin-এর দেওয়া Access Code লিখুন।", code: "ACCESS_CODE_REQUIRED" }, { status: 428 });
    const ip = trustedClientIp(req).slice(0, 100);
    const ip_hash = createHash("sha256").update(ip).digest("hex");
    const since = encodeURIComponent(new Date(Date.now() - 15 * 60 * 1000).toISOString());
    const attempts = await db("representative_access_attempts?representative_id=eq." + rep.id + "&ip_hash=eq." + ip_hash + "&created_at=gte." + since + "&select=id&limit=5");
    if (attempts.length >= 5) return NextResponse.json({ error: "অনেকবার ভুল কোড দেওয়া হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।" }, { status: 429 });
    if (!/^[A-F0-9]{16}$/.test(code)) {
      await db("representative_access_attempts", { method: "POST", body: JSON.stringify({ representative_id: rep.id, ip_hash }) });
      return NextResponse.json({ error: "Access Code সঠিক নয়।" }, { status: 401 });
    }
    const supplied = Buffer.from(createHash("sha256").update(code).digest("hex"), "hex");
    const stored = Buffer.from(rep.access_code_hash, "hex");
    if (stored.length !== supplied.length || !timingSafeEqual(stored, supplied)) {
      await db("representative_access_attempts", { method: "POST", body: JSON.stringify({ representative_id: rep.id, ip_hash }) });
      return NextResponse.json({ error: "Access Code সঠিক নয়। Admin-এর কাছ থেকে কোড মিলিয়ে নিন।" }, { status: 401 });
    }
    // Atomically consume the code before granting this auth session.
    // The hash filter ensures only one concurrent request can use the code.
    const consumed = await db("representatives?id=eq." + rep.id + "&access_code_hash=eq." + rep.access_code_hash, {
      method: "PATCH",
      body: JSON.stringify({ access_code_hash: null, access_code_used_at: new Date().toISOString(), user_id: user.id }),
    });
    if (!consumed?.length) {
      return NextResponse.json({ error: "এই Access Code আগে ব্যবহার হয়েছে। Admin-এর কাছ থেকে নতুন কোড নিন।", code: "ACCESS_CODE_ALREADY_USED" }, { status: 409 });
    }
    await db("representative_access_attempts?representative_id=eq." + rep.id + "&ip_hash=eq." + ip_hash, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    await db("representative_access_sessions?session_id=eq." + jwt.session_id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    await db("representative_access_sessions", { method: "POST", body: JSON.stringify({ representative_id: rep.id, session_id: jwt.session_id }) });
    return NextResponse.json({ is_representative: true, authorized: true, message: "অফিসার Access Code যাচাই হয়েছে। এই ডিভাইসে লগইন চালু থাকবে।" });
  } catch (error) {
    return NextResponse.json({ error: error.message || "Access Code যাচাই করা যায়নি।" }, { status: 503 });
  }
}
