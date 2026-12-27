import { getAuthenticatedUser } from "@/lib/auth";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function db(path, options = {}) {
  const secretKey = process.env.SUPABASE_SECRET_KEY;
  const legacyServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const key = secretKey || legacyServiceRoleKey;
  if (!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const response = await fetch(URL + "/rest/v1/" + path, {
    ...options, cache: "no-store",
    headers: {
      apikey: key,
      ...(secretKey ? {} : { Authorization: "Bearer " + legacyServiceRoleKey }),
      "Content-Type": "application/json",
      Prefer: "return=representation",
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => null);
  if (!response.ok) throw new Error(data?.message || "ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}
function sessionIdFromRequest(req) {
  const token = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  try {
    const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8"));
    return /^[0-9a-f-]{36}$/i.test(payload.session_id || "") ? payload.session_id : null;
  } catch { return null; }
}
export async function getAuthorizedRepresentative(req) {
  const user = await getAuthenticatedUser(req);
  const email = user?.email?.toLowerCase();
  const session_id = sessionIdFromRequest(req);
  if (!email || !session_id) return null;
  const reps = await db("representatives?email=eq." + encodeURIComponent(email) + "&is_active=eq.true&select=id,full_name,phone,email,district_ids&limit=1");
  const rep = reps?.[0];
  if (!rep) return null;
  const grants = await db("representative_access_sessions?representative_id=eq." + rep.id + "&session_id=eq." + session_id + "&select=id&limit=1");
  return grants?.length ? rep : null;
}
