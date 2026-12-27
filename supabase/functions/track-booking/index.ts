import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

async function allowRequest(db: ReturnType<typeof createClient>, req: Request, scope: string, identity: string, limit: number, windowSeconds: number) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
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
    const body = await req.json();
    const code = String(body.booking_code || "").trim().toUpperCase();
    const phone = String(body.phone || "").replace(/\D/g, "");
    if (!/^SB-[A-F0-9]{10}$/.test(code) || phone.length < 10 || phone.length > 14) {
      return new Response(JSON.stringify({ error: "বুকিং আইডি ও সঠিক ফোন নম্বর দিন।" }), { status: 400, headers: { ...cors, "Content-Type": "application/json" } });
    }

    const url = Deno.env.get("SUPABASE_URL")!;
    const key = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const db = createClient(url, key, { auth: { persistSession: false } });
    if (!(await allowRequest(db, req, "track-booking", `${code}:${phone}`, 20, 3600))) {
      return new Response(JSON.stringify({ error: "অনেকবার বুকিং খোঁজা হয়েছে। পরে চেষ্টা করুন।" }), { status: 429, headers: { ...cors, "Content-Type": "application/json", "Retry-After": "3600" } });
    }
    const { data, error } = await db
      .from("bookings")
      .select("booking_code,status,created_at,updated_at,customer_phone,districts(district_name),service_types(name_bn)")
      .eq("booking_code", code)
      .maybeSingle();

    if (error) throw error;
    const savedPhone = String(data?.customer_phone || "").replace(/\D/g, "");
    if (!data || savedPhone !== phone) {
      return new Response(JSON.stringify({ error: "এই বুকিং আইডি ও ফোন নম্বরের মিল পাওয়া যায়নি।" }), { status: 404, headers: { ...cors, "Content-Type": "application/json" } });
    }

    const result = {
      booking_code: data.booking_code,
      status: data.status,
      created_at: data.created_at,
      updated_at: data.updated_at,
      district: data.districts?.district_name || "",
      service: data.service_types?.name_bn || "",
    };
    return new Response(JSON.stringify({ booking: result }), { status: 200, headers: { ...cors, "Content-Type": "application/json" } });
  } catch (_error) {
    return new Response(JSON.stringify({ error: "সাময়িক সমস্যা হয়েছে। পরে আবার চেষ্টা করুন।" }), { status: 500, headers: { ...cors, "Content-Type": "application/json" } });
  }
});