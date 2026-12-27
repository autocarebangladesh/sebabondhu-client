import { createHash } from "node:crypto";

const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";

export function publicRateLimitHash(scope, ip, identity = "") {
  return createHash("sha256").update([scope, ip, identity].join(":")).digest("hex");
}

export async function consumePublicRateLimit(request, scope, identity = "", limit = 60, windowSeconds = 60) {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const forwarded = request.headers.get("x-forwarded-for")?.split(",").at(-1)?.trim();
  const ip = request.headers.get("cf-connecting-ip")?.trim()
    || request.headers.get("x-real-ip")?.trim()
    || forwarded
    || "unknown";
  const keyHash = publicRateLimitHash(scope, ip, identity);
  const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/consume_public_api_rate_limit", {
    method: "POST",
    cache: "no-store",
    headers: {
      apikey: key,
      Authorization: "Bearer " + key,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      p_key_hash: keyHash,
      p_limit: limit,
      p_window_seconds: windowSeconds,
    }),
  });
  if (!response.ok) throw new Error("অনুরোধের সীমা যাচাই করা যায়নি।");
  return (await response.json()) === true;
}
