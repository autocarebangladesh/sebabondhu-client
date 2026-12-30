import "server-only";

const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const PUBLIC_KEYS = ["site_branding", "homepage_content", "contact_info", "public_notices", "platform_features"];

export async function getPublicPlatformSettings() {
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return {};
  try {
    const query = PUBLIC_KEYS.map(encodeURIComponent).join(",");
    const response = await fetch(`${SUPABASE_URL}/rest/v1/platform_settings?select=setting_key,setting_value&setting_key=in.(${query})`, {
      cache: "no-store",
      headers: {
        apikey: key,
        ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: `Bearer ${key}` }),
      },
    });
    if (!response.ok) return {};
    const rows = await response.json();
    return Object.fromEntries((Array.isArray(rows) ? rows : []).map(row => [row.setting_key, row.setting_value]));
  } catch {
    return {};
  }
}
