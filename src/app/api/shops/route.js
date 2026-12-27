import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const SUPABASE_URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
const KEY = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
// Secret keys are sent only as apikey; legacy service-role JWTs retain Bearer authorization.
async function db(path, options={}) {
  if (!KEY) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const r = await fetch(SUPABASE_URL + "/rest/v1/" + path, { ...options, cache:"no-store", headers:{ apikey:KEY, ...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+KEY}), "Content-Type":"application/json", Prefer:"return=representation", ...options.headers } });
  const data = await r.json().catch(()=>null);
  if (!r.ok) throw new Error(data?.message || "ডেটাবেজ অনুরোধ ব্যর্থ");
  return data;
}
const phone = v => String(v||"").replace(/\D/g,"").replace(/^880/,"0");
export async function GET(req) {
  try {
    if (!(await consumePublicRateLimit(req, "shops:read", "", 120, 60))) return NextResponse.json({error:"অনেক বেশি অনুরোধ করা হয়েছে। এক মিনিট পরে চেষ্টা করুন।"},{status:429});
    const {searchParams}=new globalThis.URL(req.url);
    const district=searchParams.get("district");
    const category=searchParams.get("category");
    const districts=await db("districts?select=id,district_name&is_active=eq.true&order=district_name");
    let path="local_shops?select=id,shop_name,contact_phone,whatsapp_phone,district_id,upazila,union_name,village_or_area,address,shop_category,description,products_services,opening_hours,created_at,districts(district_name)&verification_status=eq.approved&is_active=eq.true&order=shop_name";
    if(district) path += "&district_id=eq."+encodeURIComponent(district);
    if(category) path += "&shop_category=eq."+encodeURIComponent(category);
    const shops=await db(path);
    return NextResponse.json({districts,shops});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
export async function POST(req) {
  try {
    if (!(await consumePublicRateLimit(req, "shops:register:ip", "", 10, 86400))) return NextResponse.json({error:"আজ অনেকবার দোকানের আবেদন করা হয়েছে। পরে চেষ্টা করুন।"},{status:429});
    const b=await req.json();
    const shop_name=String(b.shop_name||"").trim().slice(0,160);
    const owner_name=String(b.owner_name||"").trim().slice(0,120);
    const contact_phone=phone(b.contact_phone);
    if (!(await consumePublicRateLimit(req, "shops:register:phone", contact_phone, 3, 86400))) return NextResponse.json({error:"এই নম্বর থেকে আজ সর্বোচ্চ ৩টি দোকানের আবেদন করা যাবে।"},{status:429});
    const whatsapp_phone=phone(b.whatsapp_phone||b.contact_phone);
    const district_id=String(b.district_id||"");
    const upazila=String(b.upazila||"").trim().slice(0,100);
    const union_name=String(b.union_name||"").trim().slice(0,100);
    const village_or_area=String(b.village_or_area||"").trim().slice(0,120);
    const address=String(b.address||"").trim().slice(0,500);
    const shop_category=String(b.shop_category||"").trim().slice(0,100);
    const description=String(b.description||"").trim().slice(0,1000);
    const products_services=Array.isArray(b.products_services)?b.products_services.map(x=>String(x).trim().slice(0,80)).filter(Boolean).slice(0,20):[];
    const opening_hours=String(b.opening_hours||"").trim().slice(0,120);
    if(shop_name.length<2||owner_name.length<2||!/^01\d{9}$/.test(contact_phone)||!/^01\d{9}$/.test(whatsapp_phone)||!/^([0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})$/i.test(district_id)||upazila.length<2||address.length<4||shop_category.length<2)
      return NextResponse.json({error:"দোকানের নাম, মালিকের নাম, মোবাইল, জেলা, উপজেলা, ঠিকানা ও দোকানের ধরন পূরণ করুন।"},{status:400});
    const dup=await db("local_shops?contact_phone=eq."+encodeURIComponent(contact_phone)+"&verification_status=in.(approved,pending)&select=id&limit=1");
    if(dup.length) return NextResponse.json({error:"এই নম্বরে একটি দোকানের আবেদন আগে থেকেই আছে।"},{status:409});
    const district=await db("districts?id=eq."+district_id+"&is_active=eq.true&select=id");
    if(!district.length) return NextResponse.json({error:"জেলা নির্বাচন সঠিক নয়।"},{status:400});
    const rows=await db("local_shops",{method:"POST",body:JSON.stringify({shop_name,owner_name,contact_phone,whatsapp_phone,district_id,upazila,union_name,village_or_area,address,shop_category,description,products_services,opening_hours,verification_status:"approved",is_active:true})});
    return NextResponse.json({message:"দোকানের তথ্য প্রকাশ হয়েছে। এখনই সেবাবন্ধুর দোকান তালিকায় দেখা যাবে।",shop_id:rows?.[0]?.id},{status:201});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
