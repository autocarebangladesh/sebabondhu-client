import "server-only";

const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const PUBLIC_KEYS = ["site_branding", "homepage_content", "contact_info", "public_notices", "platform_features"];

async function readRows(key, path) {
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
      cache: "no-store",
      headers: { apikey: key, ...(process.env.SUPABASE_SECRET_KEY ? {} : { Authorization: `Bearer ${key}` }) },
    });
    if (!response.ok) return [];
    const rows = await response.json();
    return Array.isArray(rows) ? rows : [];
  } catch {
    return [];
  }
}

export async function getPublicPlatformSettings() {
  const key = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!key) return {};
  const [settings, categories, serviceTypes] = await Promise.all([
    readRows(key, `platform_settings?select=setting_key,setting_value&setting_key=in.(${PUBLIC_KEYS.map(encodeURIComponent).join(",")})`),
    readRows(key, "service_categories?select=id,name_bn,icon_key,sort_order&is_active=eq.true&order=sort_order"),
    readRows(key, "service_types?select=id,category_id,name_bn,description&is_active=eq.true&order=name_bn"),
  ]);
  return {
    ...Object.fromEntries(settings.map(row => [row.setting_key, row.setting_value])),
    service_categories: categories,
    service_types: serviceTypes,
  };
}
