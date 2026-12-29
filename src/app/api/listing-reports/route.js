import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const URL="https://udirqzemmlqivsgsvlsf.supabase.co";
const TYPES={place:{table:"local_places",label:"name"},shop:{table:"local_shops",label:"shop_name"},labor_job:{table:"labor_job_requests",label:"work_title"}};
const REASONS=new Set(["fake","wrong_contact","fraud","harassment","unsafe","duplicate","other"]);
async function db(path,options={}){const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");const r=await fetch(URL+"/rest/v1/"+path,{...options,cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"return=representation",...options.headers}});const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.message||"ডেটাবেজ অনুরোধ ব্যর্থ হয়েছে।");return d;}
export async function POST(req){try{
 if(!(await consumePublicRateLimit(req,"listing-reports:ip","",12,3600)))return NextResponse.json({error:"অনেক বেশি রিপোর্ট পাঠানো হয়েছে। পরে চেষ্টা করুন।"},{status:429});
 const b=await req.json();if(String(b.website||"").trim())return NextResponse.json({message:"রিপোর্ট গ্রহণ করা হয়েছে।"},{status:201});
 const type=String(b.target_type||""),id=String(b.target_id||""),reason=String(b.reason||""),details=String(b.details||"").trim().slice(0,2000),phone=String(b.reporter_phone||"").replace(/[^+0-9]/g,"").slice(0,20);
 if(!TYPES[type]||!/^[0-9a-f-]{36}$/i.test(id)||!REASONS.has(reason)||details.length<10)return NextResponse.json({error:"তথ্যগুলো ঠিকভাবে পূরণ করুন।"},{status:400});
 if(!(await consumePublicRateLimit(req,"listing-reports:target",id,3,3600)))return NextResponse.json({error:"এই তালিকার বিষয়ে ঘণ্টায় সর্বোচ্চ ৩টি রিপোর্ট নেওয়া যাবে।"},{status:429});
 const config=TYPES[type];const rows=await db(config.table+"?select=id,"+config.label+"&id=eq."+id+"&limit=1");
 if(!rows?.length)return NextResponse.json({error:"তালিকাটি পাওয়া যায়নি।"},{status:404});
 await db("listing_reports",{method:"POST",body:JSON.stringify({target_type:type,target_id:id,target_name:String(rows[0][config.label]||"").slice(0,180),reason,details,reporter_phone:phone||null})});
 return NextResponse.json({success:true,message:"রিপোর্ট জমা হয়েছে। যাচাই না হওয়া পর্যন্ত কোনো তালিকা স্বয়ংক্রিয়ভাবে বন্ধ করা হবে না।"},{status:201});
 }catch(e){return NextResponse.json({error:e.message||"রিপোর্ট জমা দেওয়া যায়নি।"},{status:503});}}
