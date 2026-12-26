import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

export const runtime = "nodejs";
const ADMIN = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const BUCKET = "promotion-post-images";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

export async function POST(req) {
  const user = await getAuthenticatedUser(req);
  if (user?.email?.toLowerCase() !== ADMIN) {
    return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  }

  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) {
    return NextResponse.json({ error: "সার্ভার সেটআপ অসম্পূর্ণ।" }, { status: 503 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "একটি ছবি নির্বাচন করুন।" }, { status: 400 });
    }
    const extension = TYPES.get(file.type);
    if (!extension) {
      return NextResponse.json({ error: "শুধু JPG, PNG অথবা WebP ছবি দেওয়া যাবে।" }, { status: 415 });
    }
    if (file.size < 1 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।" }, { status: 413 });
    }

    const objectPath = `campaigns/${crypto.randomUUID()}.${extension}`;
    const upload = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: key,
        Authorization: `Bearer ${key}`,
        "Content-Type": file.type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "x-upsert": "false",
      },
      body: await file.arrayBuffer(),
      cache: "no-store",
    });
    const result = await upload.json().catch(() => null);
    if (!upload.ok) {
      return NextResponse.json({ error: result?.message || "ছবি আপলোড করা যায়নি।" }, { status: 502 });
    }

    const image_url = `${SUPABASE_URL}/storage/v1/object/public/${BUCKET}/${objectPath}`;
    return NextResponse.json({ success: true, image_url, path: objectPath });
  } catch (error) {
    return NextResponse.json({ error: error.message || "ছবি আপলোড ব্যর্থ হয়েছে।" }, { status: 500 });
  }
}
