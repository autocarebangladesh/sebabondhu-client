import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

const OWNER = "sastrading52@gmail.com";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const SETTING_KEYS = new Set(["site_branding","homepage_content","contact_info","public_notices","platform_features","labor_settings","booking_settings","representative_settings"]);

async function isOwner(req) {
  const user = await getAuthenticatedUser(req);
  return user?.email?.toLowerCase() === OWNER;
}
async function db(path, options = {}) {
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("সার্ভার ডেটাবেস সংযোগ প্রস্তুত নয়।");
  const response = await fetch(URL + "/rest/v1/" + path, {
    ...options, cache: "no-store",
    headers: { apikey: key, ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: "Bearer " + key }), "Content-Type": "application/json", Prefer: "return=representation", ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেস অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}
function safeJson(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("সেটিংসের মান JSON অবজেক্ট হতে হবে।");
  const encoded = JSON.stringify(value);
  if (encoded.length > 20000) throw new Error("সেটিংসের আকার ২০ KB-এর বেশি হতে পারবে না।");
  return JSON.parse(encoded);
}
async function audit(actor, action, target, before, after) {
  const path = "platform_settings?setting_key=eq.admin_audit_log&select=setting_value";
  const current = await db(path);
  const logs = Array.isArray(current?.[0]?.setting_value?.entries) ? current[0].setting_value.entries : [];
  logs.unshift({ at: new Date().toISOString(), actor, action, target, before: before ?? null, after: after ?? null });
  await db("platform_settings?on_conflict=setting_key", {
    method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" },
    body: JSON.stringify({ setting_key: "admin_audit_log", setting_value: { entries: logs.slice(0, 200) }, updated_at: new Date().toISOString() })
  });
}
export async function GET(req) {
  if (!(await isOwner(req))) return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const [settings, categories, types, commissions, representativeRules, districts] = await Promise.all([
      db("platform_settings?select=setting_key,setting_value,updated_at&order=setting_key"),
      db("service_categories?select=id,name_bn,name_en,icon_key,sort_order,is_active&order=sort_order"),
      db("service_types?select=id,category_id,name_bn,name_en,description,is_active&order=name_bn"),
      db("commission_rules?select=id,service_group,commission_percent,is_active&order=service_group"),
      db("representative_commission_rules?select=id,activity_code,activity_name_bn,commission_amount,is_active&order=activity_code"),
      db("districts?select=id,division_name,district_name,is_active&order=district_name")
    ]);
    return NextResponse.json({ settings: settings.filter(x => x.setting_key !== "admin_audit_log"), audit: settings.find(x => x.setting_key === "admin_audit_log")?.setting_value?.entries || [], categories, types, commissions, representativeRules, districts });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 503 }); }
}
export async function PATCH(req) {
  const user = await getAuthenticatedUser(req);
  if (user?.email?.toLowerCase() !== OWNER) return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  try {
    const body = await req.json();
    const id = String(body.id || "");
    const actor = user.email;
    if (body.action === "save_setting") {
      const key = String(body.key || "");
      if (!SETTING_KEYS.has(key)) return NextResponse.json({ error: "এই সেটিংস পরিবর্তনের অনুমতি নেই।" }, { status: 400 });
      const value = safeJson(body.value);
      const old = await db("platform_settings?setting_key=eq." + encodeURIComponent(key) + "&select=setting_value");
      await db("platform_settings?on_conflict=setting_key", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify({ setting_key: key, setting_value: value, updated_at: new Date().toISOString() }) });
      await audit(actor, "save_setting", key, old?.[0]?.setting_value, value);
      return NextResponse.json({ success: true, message: "সেটিংস সংরক্ষণ হয়েছে।" });
    }
    if (body.action === "restore_setting") {
      const key = String(body.key || "");
      if (!SETTING_KEYS.has(key)) return NextResponse.json({ error: "এই সেটিংস পুনরুদ্ধারের অনুমতি নেই।" }, { status: 400 });
      const value = safeJson(body.value);
      const old = await db("platform_settings?setting_key=eq." + encodeURIComponent(key) + "&select=setting_value");
      await db("platform_settings?on_conflict=setting_key", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify({ setting_key: key, setting_value: value, updated_at: new Date().toISOString() }) });
      await audit(actor, "restore_setting", key, old?.[0]?.setting_value, value);
      return NextResponse.json({ success: true, message: "আগের সেটিংস ফিরিয়ে আনা হয়েছে।" });
    }
    if (!/^[0-9a-f-]{36}$/i.test(id)) return NextResponse.json({ error: "সঠিক রেকর্ড নির্বাচন করুন।" }, { status: 400 });
    const active = body.is_active === true;
    const targets = {
      category: ["service_categories", "name_bn,is_active,sort_order,icon_key"],
      service_type: ["service_types", "name_bn,is_active,description"],
      commission_rule: ["commission_rules", "commission_percent,is_active"],
      representative_rule: ["representative_commission_rules", "commission_amount,is_active"],
      district: ["districts", "is_active"]
    };
    const target = targets[body.action];
    if (!target) return NextResponse.json({ error: "অনুমোদিত কাজ নয়।" }, { status: 400 });
    const before = await db(target[0] + "?id=eq." + id + "&select=*");
    if (!before?.length) return NextResponse.json({ error: "রেকর্ড পাওয়া যায়নি।" }, { status: 404 });
    let patch = { is_active: active };
    if (body.action === "commission_rule") {
      const n = Number(body.commission_percent);
      if (!Number.isFinite(n) || n < 0 || n > 100) return NextResponse.json({ error: "কমিশন ০ থেকে ১০০ শতাংশের মধ্যে দিন।" }, { status: 400 });
      patch.commission_percent = n;
    } else if (body.action === "representative_rule") {
      const n = Number(body.commission_amount);
      if (!Number.isFinite(n) || n < 0 || n > 1000000) return NextResponse.json({ error: "কমিশনের পরিমাণ সঠিক নয়।" }, { status: 400 });
      patch.commission_amount = n;
    } else if (body.action === "category" || body.action === "service_type") {
      const name = String(body.name_bn || "").trim();
      if (name.length < 2 || name.length > 100) return NextResponse.json({ error: "বাংলা নাম ২ থেকে ১০০ অক্ষরের মধ্যে দিন।" }, { status: 400 });
      patch.name_bn = name;
      if (body.action === "category") {
        patch.sort_order = Math.max(0, Math.min(999, Number(body.sort_order) || 0));
        patch.icon_key = String(body.icon_key || "").slice(0, 50) || null;
      } else patch.description = String(body.description || "").slice(0, 500) || null;
    }
    const rows = await db(target[0] + "?id=eq." + id, { method: "PATCH", body: JSON.stringify(patch) });
    await audit(actor, "update_" + body.action, id, before[0], rows?.[0] || patch);
    return NextResponse.json({ success: true, item: rows?.[0], message: "পরিবর্তন সংরক্ষণ হয়েছে।" });
  } catch (error) { return NextResponse.json({ error: error.message }, { status: 400 }); }
}
