import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const URL="https://udirqzemmlqivsgsvlsf.supabase.co";
const CATEGORIES=new Set(["hospital","clinic","pharmacy","police","fire_service","ambulance","bus_station","rail_station","launch_terminal","hotel","restaurant","market","shop","school","college","university","government_office","bank","post_office","garage","electrician","plumber","mechanic","transport","agriculture","other","agriculture_office","fertilizer_seed_shop","farm_equipment_rental","agricultural_worker","madrasa","technical_training","coaching_center","house_rent","land_sale","property_sale","shop_rent","office_rent","hostel_mess","vehicle_rental","tutor"]);
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const clean=(v,max)=>String(v??"").trim().slice(0,max);
function validMapsUrl(value){try{const u=new URL(value);return u.protocol==="https:"&&(u.hostname==="maps.google.com"||(u.hostname==="www.google.com"&&u.pathname.startsWith("/maps")));}catch{return false;}}
async function db(path,options={}){const key=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");const r=await fetch(URL+"/rest/v1/"+path,{...options,cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key}),"Content-Type":"application/json",Prefer:"return=representation",...options.headers}});const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.message||"তথ্য জমা দেওয়া যায়নি");return d;}
export async function POST(req){try{
 if(!(await consumePublicRateLimit(req,"places:submit","",5,3600)))return NextResponse.json({error:"এক ঘণ্টায় সর্বোচ্চ ৫টি তথ্য জমা দেওয়া যাবে। পরে আবার চেষ্টা করুন।"},{status:429});
 const b=await req.json();
 const name=clean(b.name,180),category=clean(b.category,60),district_id=clean(b.district_id,36);
 if(name.length<2||!CATEGORIES.has(category)||!UUID.test(district_id))return NextResponse.json({error:"প্রতিষ্ঠানের নাম, সঠিক ধরন ও জেলা নির্বাচন করুন।"},{status:400});
 const latitude=b.latitude===""||b.latitude==null?null:Number(b.latitude),longitude=b.longitude===""||b.longitude==null?null:Number(b.longitude);
 if((latitude===null)!==(longitude===null)||(latitude!==null&&(!Number.isFinite(latitude)||latitude < -90||latitude > 90))||(longitude!==null&&(!Number.isFinite(longitude)||longitude < -180||longitude > 180)))return NextResponse.json({error:"ম্যাপের অবস্থান সঠিক নয়।"},{status:400});
 const publicContactConsent=b.public_contact_consent===true;
 if(clean(b.phone,20).replace(/[^+\\d]/g,"")&&!publicContactConsent)return NextResponse.json({error:"ফোন নম্বর প্রকাশ করতে মালিক/প্রতিষ্ঠানের অনুমতি নিশ্চিত করুন।"} ,{status:400});
 const priceAmount=b.price_amount===""||b.price_amount==null?null:Number(b.price_amount),priceUnit=clean(b.price_unit,20)||null;
 if(priceAmount!==null&&(!Number.isFinite(priceAmount)||priceAmount<0))return NextResponse.json({error:"দাম সঠিকভাবে লিখুন।"},{status:400});
 if(priceUnit&&!["total","monthly","daily","hourly","negotiable"].includes(priceUnit))return NextResponse.json({error:"দামের ধরন সঠিক নয়।"},{status:400});
 const maps=clean(b.google_maps_url,1000);
 if(maps&&!validMapsUrl(maps))return NextResponse.json({error:"Google Maps-এর বৈধ HTTPS লিংক দিন।"},{status:400});
 const districts=await db("districts?select=id&id=eq."+district_id+"&is_active=eq.true");
 if(!districts.length)return NextResponse.json({error:"জেলা নির্বাচন সঠিক হয়নি।"},{status:400});
 const row={name,category,district_id,upazila:clean(b.upazila,100)||null,union_name:clean(b.union_name,100)||null,village_or_area:clean(b.village_or_area,120)||null,address:clean(b.address,500)||null,phone:clean(b.phone,20).replace(/[^+\d]/g,"")||null,public_contact_consent:publicContactConsent,price_amount:priceAmount,price_unit:priceUnit,latitude,longitude,google_maps_url:maps||null,description:clean(b.description,1000)||null,source_name:"জনসাধারণের জমা",verification_status:"pending",is_active:true,created_by:"public-submission"};
 const saved=await db("local_places",{method:"POST",body:JSON.stringify(row)});
 return NextResponse.json({message:"তথ্য জমা হয়েছে। Admin যাচাই করার পরই সবার জন্য প্রকাশ হবে।",id:saved?.[0]?.id},{status:201});
 }catch(e){return NextResponse.json({error:e.message||"তথ্য জমা দেওয়া যায়নি"},{status:503});}}
