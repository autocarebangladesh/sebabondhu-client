import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
const URL="https://udirqzemmlqivsgsvlsf.supabase.co";
async function db(path,options={}) { const key=process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");const r=await fetch(URL+"/rest/v1/"+path,{...options,cache:"no-store",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",Prefer:"return=representation",...(options.headers||{})}});const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.message||"ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");return d; }
async function rep(req) { const u=await getAuthenticatedUser(req),email=u?.email?.toLowerCase();if(!email)return null;const rows=await db("representatives?email=eq."+encodeURIComponent(email)+"&is_active=eq.true&select=id,full_name,district_ids&limit=1");return rows?.[0]||null; }
export async function GET(req) {
  try { const r=await rep(req);if(!r)return NextResponse.json({error:"অনুমোদিত প্রতিনিধি লগইন প্রয়োজন।"},{status:403});
    const ids=Array.isArray(r.district_ids)?r.district_ids:[];
    const filter=ids.length?"&or=(target_all_districts.eq.true,target_district_ids.ov.{"+ids.join(",")+"})":"&target_all_districts=eq.true";
    const [posts,reports]=await Promise.all([db("promotion_posts?status=eq.published&select=*&order=published_at.desc&limit=200"+filter),db("promotion_post_reports?representative_id=eq."+r.id+"&select=*&order=reported_at.desc&limit=200")]);
    return NextResponse.json({representative:r,posts,reports});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
export async function POST(req) {
  try { const r=await rep(req);if(!r)return NextResponse.json({error:"অনুমোদিত প্রতিনিধি লগইন প্রয়োজন।"},{status:403});
    const b=await req.json(), post_id=String(b.post_id||""), platform=["facebook","whatsapp","other"].includes(b.platform)?b.platform:"facebook";
    for (const url of [b.post_url,b.screenshot_url]) if (url && !/^https:\/\//i.test(String(url).trim())) return NextResponse.json({error:"লিংক অবশ্যই HTTPS হতে হবে।"},{status:400});
    if(!/^[0-9a-f-]{36}$/i.test(post_id))return NextResponse.json({error:"পোস্ট নির্বাচন করুন।"},{status:400});
    const posts=await db("promotion_posts?id=eq."+post_id+"&status=eq.published&select=id,target_all_districts,target_district_ids");
    if(!posts?.length)return NextResponse.json({error:"প্রকাশিত পোস্ট পাওয়া যায়নি।"},{status:404});
    const p=posts[0],ids=Array.isArray(r.district_ids)?r.district_ids:[];
    if(!p.target_all_districts&&!p.target_district_ids.some(id=>ids.includes(id)))return NextResponse.json({error:"এই পোস্ট আপনার জেলার জন্য নয়।"},{status:403});
    const rows=await db("promotion_post_reports",{method:"POST",body:JSON.stringify({post_id,representative_id:r.id,district_id:ids[0]||null,platform,group_name:String(b.group_name||"").trim().slice(0,160)||null,post_url:String(b.post_url||"").trim().slice(0,500)||null,screenshot_url:String(b.screenshot_url||"").trim().slice(0,500)||null,note:String(b.note||"").trim().slice(0,500)||null})});
    return NextResponse.json({success:true,report:rows[0],message:"প্রচারের রিপোর্ট জমা হয়েছে।"});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
