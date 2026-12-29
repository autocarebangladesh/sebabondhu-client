import { createHash } from "node:crypto";

const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";

function serverApiCredentials() {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const key = secretKey || legacyServiceRoleKey;
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ: Supabase server key পাওয়া যায়নি।");
  return {
    apikey: key,
    ...(secretKey ? {} : { Authorization: "Bearer " + legacyServiceRoleKey }),
  };
}

// Vercel overwrites x-real-ip with the edge-observed client address. Do not trust
// client-supplied CF-Connecting-IP or X-Forwarded-For values for security limits.
export function trustedClientIp(request) {
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

export function publicRateLimitHash(scope, ip, identity = "") {
  return createHash("sha256").update([scope, ip, identity].join(":")).digest("hex");
}

export async function consumePublicRateLimit(request, scope, identity = "", limit = 60, windowSeconds = 60) {
  const credentials = serverApiCredentials();
  const ip = trustedClientIp(request);
  const keyHash = publicRateLimitHash(scope, ip, identity);
  const response = await fetch(SUPABASE_URL + "/rest/v1/rpc/consume_public_api_rate_limit", {
    method: "POST",
    cache: "no-store",
    headers: {
      ...credentials,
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
