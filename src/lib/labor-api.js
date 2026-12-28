const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
export const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_u-AiA_-TCqzVYX9-9HbvTA_IfGSBcYq";

export async function laborRequest(payload) {
  const response = await fetch(SUPABASE_URL + "/functions/v1/labor-marketplace", {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: SUPABASE_PUBLISHABLE_KEY },
    body: JSON.stringify(payload),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "অনুরোধটি সম্পন্ন করা যায়নি।");
  return data;
}
