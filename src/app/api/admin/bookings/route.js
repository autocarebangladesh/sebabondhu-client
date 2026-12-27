import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
const ADMIN_EMAIL = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function admin(req) { const user = await getAuthenticatedUser(req); return user?.email?.toLowerCase() === ADMIN_EMAIL ? user : null; }
async function db(path, options = {}) {
  const key = (process.env.SUPABASE_SECRET_KEY || (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY));
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not configured on the server.");
  const response = await fetch(SUPABASE_URL + "/rest/v1/" + path, { ...options, cache: "no-store", headers: { apikey: key, ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: "Bearer " + key }), "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) } });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজে সমস্যা হয়েছে।");
  return data;
}
export async function GET(req) {
  if (!(await admin(req))) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [bookings, representatives, providers] = await Promise.all([
      db("bookings?select=id,booking_code,customer_name,customer_phone,address,details,preferred_at,status,final_amount,estimated_amount,is_urgent,urgency_note,booking_channel,created_at,updated_at,assigned_rep_id,assigned_provider_id,district_id,districts(district_name),service_types(name_bn)&order=created_at.desc&limit=150"),
      db("representatives?select=id,full_name,phone,email,district_ids&is_active=eq.true&order=full_name"),
      db("provider_profiles?select=id,business_name,contact_phone,district_id,districts(district_name)&verification_status=eq.approved&is_available=eq.true&order=business_name")
    ]);
    return NextResponse.json({ bookings, representatives, providers });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
export async function PATCH(req) {
  const user = await admin(req);
  if (!user) return NextResponse.json({ error: "অ্যাডমিন অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const status = String(body.status || "");
    const repId = body.assigned_rep_id == null || body.assigned_rep_id === "" ? null : String(body.assigned_rep_id);
    const providerId = body.assigned_provider_id == null || body.assigned_provider_id === "" ? null : String(body.assigned_provider_id);
    const allowed = ["new", "representative_accepted", "provider_assigned", "in_progress", "completed", "cancelled"];
    if (!/^[0-9a-f-]{36}$/i.test(id) || !allowed.includes(status)) return NextResponse.json({ error: "সঠিক বুকিং ও অবস্থা নির্বাচন করুন।" }, { status: 400 });
    if (repId && !/^[0-9a-f-]{36}$/i.test(repId)) return NextResponse.json({ error: "সঠিক প্রতিনিধি নির্বাচন করুন।" }, { status: 400 });
    if (providerId && !/^[0-9a-f-]{36}$/i.test(providerId)) return NextResponse.json({ error: "সঠিক সেবাদাতা নির্বাচন করুন।" }, { status: 400 });
    const before = await db("bookings?id=eq." + id + "&select=id,status,assigned_rep_id,assigned_provider_id,district_id");
    if (!before?.length) return NextResponse.json({ error: "বুকিং পাওয়া যায়নি।" }, { status: 404 });
    const old = before[0];
    if (repId) {
      const reps = await db("representatives?id=eq." + repId + "&is_active=eq.true&select=id,district_ids");
      const rep = reps?.[0];
      if (!rep) return NextResponse.json({ error: "সক্রিয় প্রতিনিধি পাওয়া যায়নি।" }, { status: 400 });
      if (!Array.isArray(rep.district_ids) || !rep.district_ids.includes(old.district_id)) {
        return NextResponse.json({ error: "এই প্রতিনিধি বুকিংয়ের জেলার দায়িত্বে নেই। আগে Admin থেকে জেলার দায়িত্ব বরাদ্দ করুন।" }, { status: 400 });
      }
    }
    if (providerId) {
      const providers = await db("provider_profiles?id=eq." + providerId + "&verification_status=eq.approved&is_available=eq.true&district_id=eq." + old.district_id + "&select=id");
      if (!providers?.length) return NextResponse.json({ error: "এই জেলার অনুমোদিত ও চালু সেবাদাতা পাওয়া যায়নি।" }, { status: 400 });
      if (!["provider_assigned", "in_progress", "completed"].includes(status)) return NextResponse.json({ error: "সেবাদাতা বরাদ্দের জন্য সেবাদাতা নির্ধারিত অবস্থা নির্বাচন করুন।" }, { status: 400 });
    }
    const patch = { status, updated_at: new Date().toISOString() };
    // Preserve assignments when the caller only changes booking status.
    if (Object.prototype.hasOwnProperty.call(body, "assigned_rep_id")) patch.assigned_rep_id = repId;
    if (Object.prototype.hasOwnProperty.call(body, "assigned_provider_id")) patch.assigned_provider_id = providerId;
    if (body.final_amount !== undefined && body.final_amount !== null && body.final_amount !== "") {
      const amount = Number(body.final_amount);
      if (!Number.isFinite(amount) || amount < 0 || amount > 10000000) return NextResponse.json({ error: "চূড়ান্ত বিল ০ থেকে ১ কোটি টাকার মধ্যে দিন।" }, { status: 400 });
      patch.final_amount = amount;
    }
    const updated = await db("bookings?id=eq." + id, { method: "PATCH", body: JSON.stringify(patch) });
    if (!updated?.length) return NextResponse.json({ error: "বুকিং আপডেট হয়নি।" }, { status: 409 });
    if (old.status !== status) {
      await db("booking_status_history", { method: "POST", body: JSON.stringify({ booking_id: id, old_status: old.status, new_status: status, note: "Owner Admin দ্বারা আপডেট", changed_by: user.id }) });
    }
    return NextResponse.json({ booking: updated[0], message: "বুকিং আপডেট হয়েছে।" });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
