import { NextResponse } from "next/server";
import { consumePublicRateLimit } from "@/lib/public-rate-limit";
const SUPABASE_URL="https://udirqzemmlqivsgsvlsf.supabase.co";
const CATEGORIES=["hospital","clinic","pharmacy","police","fire_service","ambulance","bus_station","rail_station","launch_terminal","hotel","restaurant","market","shop","school","college","university","government_office","bank","post_office","garage","electrician","plumber","mechanic","transport","agriculture","other","agriculture_office","fertilizer_seed_shop","farm_equipment_rental","agricultural_worker","madrasa","technical_training","coaching_center","house_rent","land_sale","property_sale","shop_rent","office_rent","hostel_mess","vehicle_rental","tutor"];
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SAFE_TEXT=/^[\p{L}\p{N}\s.'’()-]+$/u;
function filterText(value,max=100){const v=String(value||"").trim();return v.length<=max&&SAFE_TEXT.test(v)?v:null;}
async function db(path){const key=process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;if(!key)throw new Error("সার্ভার সেটআপ অসম্পূর্ণ।");const r=await fetch(SUPABASE_URL+"/rest/v1/"+path,{cache:"no-store",headers:{apikey:key,...(process.env.SUPABASE_SECRET_KEY?{}:{Authorization:"Bearer "+key})}});const d=await r.json().catch(()=>null);if(!r.ok)throw new Error(d?.message||"তথ্য পাওয়া যায়নি");return d;}
export async function GET(req){try{
 if(!(await consumePublicRateLimit(req,"places:read","",120,60)))return NextResponse.json({error:"অনেক বেশি অনুরোধ করা হয়েছে। এক মিনিট পরে চেষ্টা করুন।"},{status:429});
 const p=new URL(req.url).searchParams;
 let path="local_places?select=id,name,category,district_id,upazila,union_name,village_or_area,address,phone,public_contact_consent,price_amount,price_unit,alternate_phone,latitude,longitude,google_maps_url,opening_hours,description,last_verified_at,districts(district_name)&verification_status=eq.verified&is_active=eq.true&order=name&limit=500";
 const district=p.get("district_id"),category=p.get("category"),upazila=p.get("upazila"),unionName=p.get("union_name"),village=p.get("village_or_area"),q=p.get("q");
 const lat=p.has("lat")?Number(p.get("lat")):null,lon=p.has("lon")?Number(p.get("lon")):null;
 if((lat!==null&&(!Number.isFinite(lat)||lat < -90||lat > 90))||(lon!==null&&(!Number.isFinite(lon)||lon < -180||lon > 180))||(lat!==null)!==(lon!==null))return NextResponse.json({error:"অবস্থানের তথ্য সঠিক নয়।"},{status:400});
 if(district){if(!UUID.test(district))return NextResponse.json({error:"জেলার সঠিক পরিচিতি দিন।"},{status:400});path+="&district_id=eq."+district;}
 if(category){if(category!=="labor_jobs"&&!CATEGORIES.includes(category))return NextResponse.json({error:"সেবার ধরন সঠিক নয়।"},{status:400});if(category!=="labor_jobs")path+="&category=eq."+category;}
 for(const [key,value] of [["upazila",upazila],["union_name",unionName],["village_or_area",village]]){if(value){const v=filterText(value);if(!v)return NextResponse.json({error:"এলাকার নাম সঠিকভাবে লিখুন।"},{status:400});path+="&"+key+"=ilike.*"+encodeURIComponent(v)+"*";}}
 if(q){const v=filterText(q,80);if(!v)return NextResponse.json({error:"খোঁজার শব্দে অগ্রহণযোগ্য চিহ্ন আছে।"},{status:400});const term="*"+v+"*";const fields=["name","address","upazila","union_name","village_or_area","description"];path+="&or="+encodeURIComponent("("+fields.map(field=>field+".ilike."+term).join(",")+")");}
 if(lat!==null&&lon!==null){
  const rad=n=>n*Math.PI/180;
  const latDelta=30/111,lonDelta=30/(111*Math.max(Math.cos(rad(lat)),0.1));
  const minLat=Math.max(-90,lat-latDelta),maxLat=Math.min(90,lat+latDelta);
  const minLon=Math.max(-180,lon-lonDelta),maxLon=Math.min(180,lon+lonDelta);
  path+="&and="+encodeURIComponent("(latitude.gte."+minLat+",latitude.lte."+maxLat+",longitude.gte."+minLon+",longitude.lte."+maxLon+")");
 }
 // GPS results can include shop/job records when the user also selected an area.
 // These records have no coordinates, so they are area matches, not distance-ranked pins.
 const hasAreaScope=Boolean(district||upazila||unionName||village);
 const includeShops=(category===""||category==="shop")&&(lat===null||hasAreaScope);
 const includeJobs=(category===""||category==="labor_jobs")&&(lat===null||hasAreaScope);
 let shopPath="local_shops?select=id,shop_name,contact_phone,whatsapp_phone,district_id,upazila,union_name,village_or_area,address,shop_category,description,products_services,opening_hours,created_at,districts(district_name)&verification_status=eq.approved&is_active=eq.true&order=shop_name&limit=500";
 if(includeShops){
  if(district)shopPath+="&district_id=eq."+district;
  for(const [key,value] of [["upazila",upazila],["union_name",unionName],["village_or_area",village]]){if(value){const v=filterText(value);shopPath+="&"+key+"=ilike.*"+encodeURIComponent(v)+"*";}}
  if(q){const term="*"+filterText(q,80)+"*";const fields=["shop_name","address","upazila","union_name","village_or_area","description","shop_category"];shopPath+="&or="+encodeURIComponent("("+fields.map(field=>field+".ilike."+term).join(",")+")");}
 }
 const jobToday=new Date().toISOString().slice(0,10);
 let jobPath="labor_job_requests?select=id,job_code,work_title,work_details,worker_type,worker_count,wage_amount,wage_basis,work_date,expected_days,district_id,upazila,union_name,village,districts(district_name)&status=in.(reviewing,workers_found)&work_date=gte."+jobToday+"&order=created_at.desc&limit=50";
 if(district)jobPath+="&district_id=eq."+district;
 const jobsPromise=includeJobs?db(jobPath).catch(()=>[]):Promise.resolve([]);
 const [rows,districts,shops,jobs]=await Promise.all([category==="labor_jobs"?Promise.resolve([]):db(path),db("districts?select=id,district_name&is_active=eq.true&order=district_name"),includeShops?db(shopPath):Promise.resolve([]),jobsPromise]);
 let items=rows;
 if(lat!==null&&lon!==null){
  const rad=n=>n*Math.PI/180;
  items=rows.map(x=>{
   const has=x.latitude!==null&&x.longitude!==null&&Number.isFinite(Number(x.latitude))&&Number.isFinite(Number(x.longitude));
   if(!has)return null;
   const dLat=rad(Number(x.latitude)-lat),dLon=rad(Number(x.longitude)-lon),a=Math.sin(dLat/2)**2+Math.cos(rad(lat))*Math.cos(rad(Number(x.latitude)))*Math.sin(dLon/2)**2;
   return {...x,distance_km:6371*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a))};
  }).filter(x=>x&&x.distance_km<=30).sort((a,b)=>a.distance_km-b.distance_km).slice(0,200);
 }
 items=items.map(x=>({...x,phone:x.public_contact_consent?x.phone:null,alternate_phone:x.public_contact_consent?x.alternate_phone:null}));
 const shopItems=shops.map(s=>({id:"shop-"+s.id,name:s.shop_name,category:"shop",source_type:"shop",district_id:s.district_id,upazila:s.upazila,union_name:s.union_name,village_or_area:s.village_or_area,address:s.address,phone:s.contact_phone,alternate_phone:s.whatsapp_phone,public_contact_consent:true,price_amount:null,price_unit:null,latitude:null,longitude:null,google_maps_url:null,opening_hours:s.opening_hours,description:[s.description,s.products_services?.length?"পণ্য/সেবা: "+s.products_services.join(", "):""].filter(Boolean).join(" • "),last_verified_at:null,created_at:s.created_at,districts:s.districts}));
 const jobItems=jobs.filter(j=>(!upazila||String(j.upazila||"").toLowerCase().includes(upazila.toLowerCase()))&&(!unionName||String(j.union_name||"").toLowerCase().includes(unionName.toLowerCase()))&&(!village||String(j.village||"").toLowerCase().includes(village.toLowerCase()))&&(!q||[j.work_title,j.work_details,j.upazila,j.union_name,j.village,j.districts?.district_name,j.job_code].some(v=>String(v||"").toLowerCase().includes(q.toLowerCase())))).map(j=>({id:"job-"+j.id,name:j.work_title,category:"labor_jobs",source_type:"labor_job",district_id:j.district_id,upazila:j.upazila,union_name:j.union_name,village_or_area:j.village,address:[j.upazila,j.union_name,j.village].filter(Boolean).join(", "),phone:null,alternate_phone:null,public_contact_consent:false,price_amount:j.wage_amount,price_unit:j.wage_amount===null?"negotiable":"daily",latitude:null,longitude:null,google_maps_url:null,opening_hours:null,description:[j.work_details,j.work_date?"কাজের তারিখ: "+j.work_date:"",j.worker_count?"শ্রমিক: "+j.worker_count+" জন":""].filter(Boolean).join(" • "),last_verified_at:null,districts:j.districts,job_code:j.job_code}));
 items=[...items,...shopItems,...jobItems].sort((a,b)=>a.name.localeCompare(b.name,"bn"));
 return NextResponse.json({items,districts});
 }catch(e){return NextResponse.json({error:e.message},{status:503});}}
