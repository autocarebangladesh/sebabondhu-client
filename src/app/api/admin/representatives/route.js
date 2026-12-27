import { NextResponse } from "next/server";
import { createHash, randomBytes } from "node:crypto";
import { getAuthenticatedUser } from "@/lib/auth";

const ADMIN_EMAIL = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";

async function allowed(req) {
  const user = await getAuthenticatedUser(req);
  return user?.email?.toLowerCase() === ADMIN_EMAIL;
}

async function db(path, options = {}) {
  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is missing.");
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, {
    ...options,
    cache: "no-store",
    headers: {
      apikey: key,
      ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: "Bearer " + key }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "Database error");
  return data;
}

export async function GET(req) {
  if (!(await allowed(req))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [representatives, districts] = await Promise.all([
      db("representatives?select=id,full_name,phone,email,district_ids,is_active,created_at,access_code_issued_at,access_code_used_at&order=created_at.desc"),
      db("districts?select=id,district_name&is_active=eq.true&order=district_name"),
    ]);
    return NextResponse.json({ representatives, districts });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}

export async function POST(req) {
  if (!(await allowed(req))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    const full_name = String(body.full_name || "").trim().slice(0, 100);
    const phone = String(body.phone || "").replace(/\D/g, "");
    const email = String(body.email || "").trim().toLowerCase();
    const district_ids = Array.isArray(body.district_ids) ? [...new Set(body.district_ids.map(String))] : [];

    if (
      full_name.length < 2 ||
      !/^01\d{9}$/.test(phone) ||
      !/^\S+@\S+\.\S+$/.test(email) ||
      !district_ids.length ||
      district_ids.some((id) => !/^[0-9a-f-]{36}$/i.test(id))
    ) {
      return NextResponse.json({ error: "নাম, সঠিক মোবাইল, ইমেইল এবং অন্তত একটি জেলা নির্বাচন করুন।" }, { status: 400 });
    }

    const inserted = await db("representatives", {
      method: "POST",
      body: JSON.stringify({ full_name, phone, email, district_ids, is_active: true }),
    });
    return NextResponse.json({ representative: inserted?.[0] }, { status: 201 });
  } catch (error) {
    const duplicate = String(error.message).includes("representatives_email_lower_uidx");
    return NextResponse.json(
      { error: duplicate ? "এই ইমেইলে প্রতিনিধি আগে থেকেই আছে।" : error.message },
      { status: duplicate ? 409 : 503 },
    );
  }
}

export async function PATCH(req) {
  if (!(await allowed(req))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    if (body.action === "assign_district") {
      const district_id = String(body.district_id || "");
      const new_rep_id = body.new_rep_id ? String(body.new_rep_id) : null;
      if (!/^[0-9a-f-]{36}$/i.test(district_id) || (new_rep_id && !/^[0-9a-f-]{36}$/i.test(new_rep_id))) {
        return NextResponse.json({ error: "জেলা বা প্রতিনিধির তথ্য সঠিক নয়।" }, { status: 400 });
      }
      const result = await db("rpc/admin_reassign_district_representative", {
        method: "POST",
        body: JSON.stringify({ p_district_id: district_id, p_new_rep_id: new_rep_id }),
      });
      const inactive = await db("representatives?is_active=eq.false&select=id");
      for (const rep of inactive || []) {
        await db("representative_access_sessions?representative_id=eq." + rep.id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
        await db("representative_access_attempts?representative_id=eq." + rep.id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
        await db("representatives?id=eq." + rep.id, { method: "PATCH", body: JSON.stringify({ access_code_hash: null, access_code_issued_at: null, access_code_used_at: null }) });
      }
      return NextResponse.json({ success: true, result, message: new_rep_id ? "জেলার দায়িত্ব নতুন প্রতিনিধিকে দেওয়া হয়েছে।" : "জেলার দায়িত্ব সরিয়ে অফিসটি খালি রাখা হয়েছে।" });
    }
    const id = String(body.id || "");
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "সঠিক আইডি দিন।" }, { status: 400 });
    if (body.action === "issue_access_code") {
      const reps = await db("representatives?id=eq." + id + "&is_active=eq.true&select=id");
      if (!reps?.length) return NextResponse.json({ error: "সক্রিয় প্রতিনিধি ছাড়া কোড দেওয়া যাবে না।" }, { status: 409 });
      const access_code = randomBytes(8).toString("hex").toUpperCase();
      const access_code_hash = createHash("sha256").update(access_code).digest("hex");
      await db("representative_access_sessions?representative_id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      await db("representative_access_attempts?representative_id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
      const rows = await db("representatives?id=eq." + id, { method: "PATCH", body: JSON.stringify({ access_code_hash, access_code_issued_at: new Date().toISOString(), access_code_used_at: null }) });
      return NextResponse.json({ representative: rows?.[0], access_code, message: "নতুন Access Code তৈরি হয়েছে। নিরাপদে অফিসারকে দিন; পরে আর দেখা যাবে না।" });
    }
    const is_active = Boolean(body.is_active);
    const rows = await db("representatives?id=eq." + id, {
      method: "PATCH",
      body: JSON.stringify({ is_active, access_code_hash: null, access_code_issued_at: null, access_code_used_at: null }),
    });
    if (!rows?.length) return NextResponse.json({ error: "প্রতিনিধি পাওয়া যায়নি।" }, { status: 404 });
    await db("representative_access_sessions?representative_id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    await db("representative_access_attempts?representative_id=eq." + id, { method: "DELETE", headers: { Prefer: "return=minimal" } });
    return NextResponse.json({ representative: rows[0], message: is_active ? "অ্যাকাউন্ট চালু হয়েছে। নতুন Access Code দিতে হবে।" : "অফিসারের প্রবেশ বন্ধ এবং সব ডিভাইসের অনুমতি বাতিল হয়েছে।" });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 503 });
  }
}
