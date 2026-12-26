const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const SUPABASE_KEY = "sb_publishable_u-AiA_-TCqzVYX9-9HbvTA_IfGSBcYq";

async function request(path, options = {}) {
  const response = await fetch(SUPABASE_URL + path, {
    ...options,
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json", ...(options.headers || {}) },
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || data.error || "তথ্য পাওয়া যায়নি।");
  return data;
}

export async function getServiceCatalog() {
  const [districts, services] = await Promise.all([
    request("/rest/v1/districts?select=id,district_name&is_active=eq.true&order=district_name"),
    request("/rest/v1/service_types?select=id,name_bn,category_id,service_categories(name_bn)&is_active=eq.true&order=name_bn"),
  ]);
  return { districts, services };
}

export async function createServiceBooking(payload) {
  const response = await fetch(SUPABASE_URL + "/functions/v1/create-booking", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "বুকিং সংরক্ষণ করা যায়নি।");
  return data;
}

export async function trackServiceBooking(booking_code, phone) {
  const response = await fetch(SUPABASE_URL + "/functions/v1/track-booking", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_KEY },
    body: JSON.stringify({ booking_code, phone }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "বুকিং খুঁজে পাওয়া যায়নি।");
  return data.booking;
}
