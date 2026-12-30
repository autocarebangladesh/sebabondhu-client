import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
const URL="https://udirqzemmlqivsgsvlsf.supabase.co",ADMIN="sastrading52@gmail.com";
const TABLES={place:"local_places",shop:"local_shops",labor_job:"labor_job_requests"};
async function allowed(req){const u=await getAuthenticatedUser(req);return u?.email?.toLowerCase()===ADMIN;}
async function db(path,options={}){const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");const r=await fetch(URL+"/rest/v1/"+path,{...options,cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"return=representation",...options.headers}});const d=await r.json().catch(()=>null);if(!r.ok){const e=new Error(d?.message||"ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");e.status=r.status;throw e;}return d;}
export async function GET(req){if(!(await allowed(req)))return NextResponse.json({error:"অ্যাডমিন অনুমতি প্রয়োজন।"},{status:403});try{const rows=await db("listing_reports?select=*&order=created_at.desc&limit=300");return NextResponse.json({reports:rows});}catch(e){return NextResponse.json({error:e.message},{status:503});}}
export async function PATCH(req){if(!(await allowed(req)))return NextResponse.json({error:"অ্যাডমিন অনুমতি প্রয়োজন।"},{status:403});try{
 const b=await req.json(),id=String(b.id||""),status=String(b.status||""),note=String(b.admin_note||"").trim().slice(0,1000);
 if(!/^[0-9a-f-]{36}$/i.test(id)||!["reviewing","resolved","rejected"].includes(status))return NextResponse.json({error:"সঠিক রিপোর্ট ও অবস্থা নির্বাচন করুন।"},{status:400});
 const found=await db("listing_reports?id=eq."+id+"&select=id,target_type,target_id&limit=1");if(!found?.length)return NextResponse.json({error:"রিপোর্ট পাওয়া যায়নি।"},{status:404});
 if(b.action==="deactivate"){
   const t=TABLES[found[0].target_type];if(!t)return NextResponse.json({error:"তালিকার ধরন সঠিক নয়।"},{status:400});
   const changed=found[0].target_type==="labor_job" ? await db(t+"?id=eq."+found[0].target_id+"&status=not.in.(completed,cancelled)",{method:"PATCH",body:JSON.stringify({status:"cancelled"})}) : await db(t+"?id=eq."+found[0].target_id,{method:"PATCH",body:JSON.stringify({is_active:false})});
   if(!changed?.length)return NextResponse.json({error:"তালিকাটি পাওয়া যায়নি, অথবা ইতিমধ্যে বন্ধ/সম্পন্ন হয়েছে।"},{status:409});
 }
 const rows=await db("listing_reports?id=eq."+id,{method:"PATCH",body:JSON.stringify({status,admin_note:note||null,updated_at:new Date().toISOString()})});
 return NextResponse.json({success:true,report:rows?.[0],message:b.action==="deactivate"?"তালিকা নিষ্ক্রিয় এবং রিপোর্ট আপডেট হয়েছে।":"রিপোর্ট আপডেট হয়েছে।"});
 }catch(e){return NextResponse.json({error:e.message},{status:503});}}
