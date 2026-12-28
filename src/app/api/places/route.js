import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const SUPABASE_URL="https://udirqzemmlqivsgsvlsf.supabase.co";
const CATEGORIES=["hospital","clinic","pharmacy","police","fire_service","ambulance","bus_station","rail_station","launch_terminal","hotel","restaurant","market","shop","school","college","university","government_office","bank","post_office","garage","electrician","plumber","mechanic","transport","agriculture","other"];
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SAFE_TEXT=/^[\p{L}\p{N}\s.'’()-]+$/u;
function filterText(value,max=100){const v=String(value||"").trim();return v.length<=max&&SAFE_TEXT.test(v)?v:null;}
async function db(path){const key=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");const r=await fetch(SUPABASE_URL+"/rest/v1/"+path,{cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key})}});const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.message||"তথ্য পাওয়া যায়নি");return d;}
export async function GET(req){try{
 if(!(await consumePublicRateLimit(req,"places:read","",120,60)))return NextResponse.json({error:"অনেক বেশি অনুরোধ করা হয়েছে। এক মিনিট পরে চেষ্টা করুন।"},{status:429});
 const p=new URL(req.url).searchParams;
 let path="local_places?select=id,name,category,district_id,upazila,union_name,village_or_area,address,phone,alternate_phone,latitude,longitude,google_maps_url,opening_hours,description,last_verified_at,districts(district_name)&verification_status=eq.verified&is_active=eq.true&order=name&limit=500";
 const district=p.get("district_id"),category=p.get("category"),upazila=p.get("upazila"),unionName=p.get("union_name"),village=p.get("village_or_area"),q=p.get("q");
 if(district){if(!UUID.test(district))return NextResponse.json({error:"জেলার সঠিক পরিচিতি দিন।"},{status:400});path+="&district_id=eq."+district;}
 if(category){if(!CATEGORIES.includes(category))return NextResponse.json({error:"সেবার ধরন সঠিক নয়।"},{status:400});path+="&category=eq."+category;}
 for(const [key,value] of [["upazila",upazila],["union_name",unionName],["village_or_area",village]]){if(value){const v=filterText(value);if(!v)return NextResponse.json({error:"এলাকার নাম সঠিকভাবে লিখুন।"},{status:400});path+="&"+key+"=ilike.*"+encodeURIComponent(v)+"*";}}
 if(q){const v=filterText(q,80);if(!v)return NextResponse.json({error:"খোঁজার শব্দে অগ্রহণযোগ্য চিহ্ন আছে।"},{status:400});const term="*"+v+"*";const fields=["name","address","upazila","union_name","village_or_area","description","phone"];path+="&or="+encodeURIComponent("("+fields.map(field=>field+".ilike."+term).join(",")+")");}
 const [items,districts]=await Promise.all([db(path),db("districts?select=id,district_name&is_active=eq.true&order=district_name")]);
 return NextResponse.json({items,districts});
 }catch(e){return NextResponse.json({error:e.message},{status:503});}}
