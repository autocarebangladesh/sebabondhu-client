import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
const ADMIN = "sastrading52@gmail.com";
const URL = "https://udirqzemmlqivsgsvlsf.supabase.co";
async function allowed(req) { const user = await getAuthenticatedUser(req); return user?.email?.toLowerCase() === ADMIN; }
async function db(path, options={}) {
  const key=(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY);
  if(!key) throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");
  const r=await fetch(URL+"/rest/v1/"+path,{...options,cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"return=representation",...(options.headers||{})}});
  const d=await r.json().catch(()=>null); if(!r.ok) throw new Error(d?.message||"ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।"); return d;
}
export async function GET(req) {
  if(!(await allowed(req))) return NextResponse.json({error:"Owner Admin অনুমতি প্রয়োজন।"},{status:403});
  try {
    const [posts,reports,districts,reps]=await Promise.all([
      db("promotion_posts?select=*&order=created_at.desc&limit=300"),
      db("promotion_post_reports?select=*&order=reported_at.desc&limit=1000"),
      db("districts?select=id,district_name&order=district_name"),
      db("representatives?select=id,full_name,phone,district_ids")
    ]);
    const repMap=new Map(reps.map(x=>[x.id,x]));
    return NextResponse.json({posts,reports:reports.map(x=>({...x,representative:repMap.get(x.representative_id)||null})),districts});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
export async function POST(req) {
  if(!(await allowed(req))) return NextResponse.json({error:"Owner Admin অনুমতি প্রয়োজন।"},{status:403});
  try {
    const b=await req.json(), title=String(b.title||"").trim(), body=String(b.body||"").trim();
    const image_url=String(b.image_url||"").trim();
    const all=b.target_all_districts!==false;
    const ids=Array.isArray(b.target_district_ids)?b.target_district_ids.filter(x=>/^[0-9a-f-]{36}$/i.test(x)):[];
    if(title.length<3||body.length<10) return NextResponse.json({error:"পোস্টের শিরোনাম ও বিস্তারিত লিখুন।"},{status:400});
    if(!all&&!ids.length) return NextResponse.json({error:"কমপক্ষে একটি জেলা নির্বাচন করুন।"},{status:400});
    if(image_url&&!/^https:\/\//i.test(image_url)) return NextResponse.json({error:"ছবির লিংক https দিয়ে শুরু হতে হবে।"},{status:400});
    const user=await getAuthenticatedUser(req);
    const rows=await db("promotion_posts",{method:"POST",body:JSON.stringify({title,body,image_url:image_url||null,target_all_districts:all,target_district_ids:all?[]:ids,status:b.status==="draft"?"draft":"published",published_at:b.status==="draft"?null:new Date().toISOString(),created_by:user.email})});
    return NextResponse.json({success:true,post:rows[0]});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
export async function PATCH(req) {
  if(!(await allowed(req))) return NextResponse.json({error:"Owner Admin অনুমতি প্রয়োজন।"},{status:403});
  try {
    const b=await req.json(), id=String(b.id||"");
    if(!/^[0-9a-f-]{36}$/i.test(id)||!["published","archived","draft"].includes(b.status)) return NextResponse.json({error:"সঠিক পোস্ট নির্বাচন করুন।"},{status:400});
    const rows=await db("promotion_posts?id=eq."+id,{method:"PATCH",body:JSON.stringify({status:b.status,published_at:b.status==="published"?new Date().toISOString():null,updated_at:new Date().toISOString()})});
    if(!rows?.length) return NextResponse.json({error:"পোস্ট পাওয়া যায়নি।"},{status:404});
    return NextResponse.json({success:true,post:rows[0]});
  } catch(e) { return NextResponse.json({error:e.message},{status:503}); }
}
