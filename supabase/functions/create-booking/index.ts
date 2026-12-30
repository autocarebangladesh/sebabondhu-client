import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function allowRequest(db: ReturnType<typeof createClient>, req: Request, scope: string, identity: string, limit: number, windowSeconds: number) {
  // Supabase Edge Functions are behind the Supabase gateway; trust only its normalized client-IP header.
  const ip = req.headers.get("x-real-ip")?.trim() || "unknown";
  const raw = [scope, ip, identity].join(":");
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(raw));
  const keyHash = Array.from(new Uint8Array(digest)).map((v) => v.toString(16).padStart(2, "0")).join("");
  const { data, error } = await db.rpc("consume_public_api_rate_limit", {
    p_key_hash: keyHash,
    p_limit: limit,
    p_window_seconds: windowSeconds,
  });
  if (error) throw error;
  return data === true;
}

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Method not allowed" }), { status: 405, headers: { ...cors, "Content-Type": "application/json" } });
  try {
    const b = await req.json();
    const name = String(b.customer_name || "").trim();
    const phone = String(b.customer_phone || "").trim();
    const address = String(b.address || "").trim();
    const district = String(b.district_id || "");
    const service = String(b.service_type_id || "");
    if (name.length < 2 || name.length > 100 || !/^\+?[0-9\s-]{10,16}$/.test(phone) || address.length < 5 || address.length > 500 ||
        !/^[0-9a-f-]{36}$/i.test(district) || !/^[0-9a-f-]{36}$/i.test(service)) {
      return new Response(JSON.stringify({ error: "সব তথ্য সঠিকভাবে পূরণ করুন।" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    }
    const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });
    const normalizedPhone = phone.replace(/\D/g, "");
    if (!(await allowRequest(db, req, "create-booking:ip", "", 30, 3600)) ||
        !(await allowRequest(db, req, "create-booking:phone", normalizedPhone, 3, 86400))) {
      return new Response(JSON.stringify({ error: "আজ অনেকবার বুকিং অনুরোধ করা হয়েছে। পরে চেষ্টা করুন।" }), { status: 429, headers: { ...cors, "Content-Type": "application/json", "Retry-After": "3600" } });
    }
    const { data: d } = await db.from("districts").select("id").eq("id", district).eq("is_active", true).maybeSingle();
    const { data: s } = await db.from("service_types").select("id").eq("id", service).eq("is_active", true).maybeSingle();
    if (!d || !s) return new Response(JSON.stringify({ error: "জেলা বা সার্ভিস নির্বাচন সঠিক নয়।" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    const preferred = b.preferred_at ? new Date(b.preferred_at) : null;
    const { data, error } = await db.from("bookings").insert({
      customer_name: name, customer_phone: phone, district_id: district, service_type_id: service,
      address, details: String(b.details || "").slice(0, 2000), preferred_at: preferred && !isNaN(preferred.getTime()) ? preferred.toISOString() : null,
      booking_channel: "website", status: "new", is_urgent: Boolean(b.is_urgent), urgency_note: String(b.urgency_note || "").slice(0, 500)
    }).select("id,booking_code").single();
    if (error) throw error;

    // The customer receives this one-time code. Only its SHA-256 hash is stored.
    const random = new Uint32Array(1);
    crypto.getRandomValues(random);
    const confirmationCode = String(random[0] % 100000000).padStart(8, "0");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(confirmationCode));
    const tokenHash = Array.from(new Uint8Array(digest)).map((v) => v.toString(16).padStart(2, "0")).join("");
    const { error: tokenError } = await db.from("booking_completion_tokens").insert({
      booking_id: data.id,
      token_hash: tokenHash,
      expires_at: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    });
    if (tokenError) {
      await db.from("bookings").delete().eq("id", data.id);
      throw tokenError;
    }
    return new Response(JSON.stringify({ booking_code: data.booking_code, confirmation_code: confirmationCode }), { status: 201, headers: { ...cors, "Content-Type": "application/json" } });
  } catch (_e) {
    return new Response(JSON.stringify({ error: "বুকিং সংরক্ষণ করা যায়নি। পরে আবার চেষ্টা করুন।" }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});