import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

export const runtime = "nodejs";
const ADMIN = "sastrading52@gmail.com";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const BUCKET = "promotion-post-images";
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = new Map([
  ["image/jpeg", { extension: "jpg", matches: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff }],
  ["image/png", { extension: "png", matches: (b) => b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47 }],
  ["image/webp", { extension: "webp", matches: (b) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" }],
]);

export async function POST(req) {
  const user = await getAuthenticatedUser(req);
  if (user?.email?.toLowerCase() !== ADMIN) {
    return NextResponse.json({ error: "Owner Admin অনুমতি প্রয়োজন।" }, { status: 403 });
  }

  const key = (process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  if (!key) {
    return NextResponse.json({ error: "সার্ভার সেটআপ অসম্পূর্ণ।" }, { status: 503 });
  }

  try {
    const form = await req.formData();
    const file = form.get("file");
    if (!file || typeof file.arrayBuffer !== "function") {
      return NextResponse.json({ error: "একটি ছবি নির্বাচন করুন।" }, { status: 400 });
    }
    const imageType = TYPES.get(file.type);
    if (!imageType) {
      return NextResponse.json({ error: "শুধু JPG, PNG অথবা WebP ছবি দেওয়া যাবে।" }, { status: 415 });
    }
    if (file.size < 1 || file.size > MAX_BYTES) {
      return NextResponse.json({ error: "ছবির সাইজ সর্বোচ্চ ৫ MB হতে পারবে।" }, { status: 413 });
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!imageType.matches(bytes)) {
      return NextResponse.json({ error: "ছবির ফাইলের ধরন সঠিক নয়।" }, { status: 415 });
    }

    const objectPath = `campaigns/${randomUUID()}.${imageType.extension}`;
    const upload = await fetch(`${SUPABASE_URL}/storage/v1/object/${BUCKET}/${objectPath}`, {
      method: "POST",
      headers: {
        apikey: key,
        ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: `Bearer ${key}` }),
        "Content-Type": file.type,
        "Cache-Control": "public, max-age=31536000, immutable",
        "x-upsert": "false",
      },
      body: bytes,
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
