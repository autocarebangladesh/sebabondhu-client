"use client";
import {useState} from "react";
function parseCSV(source){
 const rows=[];let row=[],field="",quoted=false;
 for(let i=0;i<source.length;i++){const c=source[i],n=source[i+1];if(c==='"'&&quoted&&n==='"'){field+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===","&&!quoted){row.push(field.trim());field="";}else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&n==="\n")i++;row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field="";}else field+=c;}
 if(quoted)throw Error("CSV-তে quotation mark জোড়া নেই; ফাইলটি ঠিক করুন।");row.push(field.trim());if(row.some(Boolean))rows.push(row);
 if(rows.length<2)throw Error("CSV-তে header ও অন্তত একটি তথ্যের সারি থাকতে হবে।");
 const headers=rows[0].map(x=>String(x||"").trim().replace(/^\uFEFF/,""));
 if(new Set(headers).size!==headers.length)throw Error("CSV header-এ একই নামের কলাম একাধিকবার আছে।");
 return rows.slice(1).filter(r=>r.some(Boolean)).map(r=>Object.fromEntries(headers.map((h,j)=>[h,r[j]||""])));
}
const norm=s=>String(s||"").toLocaleLowerCase("en").normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^\p{L}\p{N}]/gu,"");
function pick(row,...names){const keys=Object.keys(row);for(const n of names){const key=keys.find(k=>norm(k)===norm(n));if(key&&row[key])return String(row[key]).trim();}return "";}
function categoryFor(type){const t=norm(type);if(t.includes("hospital")||t.includes("healthcomplex")||t.includes("medicalcollegehospital"))return "hospital";if(t.includes("clinic")||t.includes("dispensary")||t.includes("healthsubcenter")||t.includes("healthsubcentre")||t.includes("communityclinic")||t.includes("familywelfare")||t.includes("diagnostic")||t.includes("consultancy")||t.includes("maternity")||t.includes("maternal")||t.includes("childwelfare")||t.includes("dental")||t.includes("unionhealth")||t.includes("healthcenter")||t.includes("healthcentre")||t.includes("urban dispensary"))return "clinic";if(t.includes("pharmacy")||t.includes("drug"))return "pharmacy";return "other";}
const districtBn={
barguna:"বরগুনা",barisal:"বরিশাল",barishal:"বরিশাল",bhola:"ভোলা",jhalokati:"ঝালকাঠি",patuakhali:"পটুয়াখালী",pirojpur:"পিরোজপুর",
bandarban:"বান্দরবান",brahmanbaria:"ব্রাহ্মণবাড়িয়া",chandpur:"চাঁদপুর",chittagong:"চট্টগ্রাম",chattogram:"চট্টগ্রাম",comilla:"কুমিল্লা",cumilla:"কুমিল্লা","coxs bazar":"কক্সবাজার",coxs:"কক্সবাজার",feni:"ফেনী",khagrachhari:"খাগড়াছড়ি",khagrachari:"খাগড়াছড়ি",lakshmipur:"লক্ষ্মীপুর",noakhali:"নোয়াখালী",rangamati:"রাঙামাটি",
dhaka:"ঢাকা",faridpur:"ফরিদপুর",gazipur:"গাজীপুর",gopalganj:"গোপালগঞ্জ",kishoreganj:"কিশোরগঞ্জ",madaripur:"মাদারীপুর",manikganj:"মানিকগঞ্জ",munshiganj:"মুন্সীগঞ্জ",narayanganj:"নারায়ণগঞ্জ",narsingdi:"নরসিংদী",rajbari:"রাজবাড়ী",shariatpur:"শরীয়তপুর",tangail:"টাঙ্গাইল",
bagerhat:"বাগেরহাট",chuadanga:"চুয়াডাঙ্গা",jashore:"যশোর",jessore:"যশোর",jhenaidah:"ঝিনাইদহ",khulna:"খুলনা",kushtia:"কুষ্টিয়া",magura:"মাগুরা",meherpur:"মেহেরপুর",narail:"নড়াইল",satkhira:"সাতক্ষীরা",
bogura:"বগুড়া",bogra:"বগুড়া",joypurhat:"জয়পুরহাট",naogaon:"নওগাঁ",natore:"নাটোর",chapainawabganj:"চাঁপাইনবাবগঞ্জ","chapai nawabganj":"চাঁপাইনবাবগঞ্জ",pabna:"পাবনা",rajshahi:"রাজশাহী",sirajganj:"সিরাজগঞ্জ",
dinajpur:"দিনাজপুর",gaibandha:"গাইবান্ধা",kurigram:"কুড়িগ্রাম",lalmonirhat:"লালমনিরহাট",nilphamari:"নীলফামারী",panchagarh:"পঞ্চগড়",rangpur:"রংপুর",thakurgaon:"ঠাকুরগাঁও",
habiganj:"হবিগঞ্জ",moulvibazar:"মৌলভীবাজার",maulvibazar:"মৌলভীবাজার",sunamganj:"সুনামগঞ্জ",sylhet:"সিলেট",
jamalpur:"জামালপুর",mymensingh:"ময়মনসিংহ",netrokona:"নেত্রকোণা",sherpur:"শেরপুর"
};
export default function PlacesBulkImport(){
 const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState(""),[progress,setProgress]=useState("");
 async function run(){
  if(!file)return;setBusy(true);setError("");setMessage("");setProgress("");
  try{
   const records=parseCSV(await file.text());const session=JSON.parse(localStorage.getItem("sebabondhu-auth")||"null");
   const headers=Object.keys(records[0]);const isDghs=headers.some(h=>["facility id","id","code"].includes(norm(h)))&&headers.some(h=>["district","district name"].includes(norm(h)))&&headers.some(h=>["type","facility type"].includes(norm(h)));
   let rows=records;let duplicateSkipped=0,inactiveSkipped=0;
   if(isDghs){
    const auth=session?.access_token?{Authorization:"Bearer "+session.access_token}:{};
    const dr=await fetch("/api/admin/places",{headers:auth,cache:"no-store"});const dd=await dr.json();if(!dr.ok)throw Error(dd.error||"জেলার তালিকা পাওয়া যায়নি");
    const districtMap=new Map((dd.districts||[]).map(d=>[norm(d.district_name),d.id]));for(const [english,bangla] of Object.entries(districtBn)){const id=districtMap.get(norm(bangla));if(id)districtMap.set(norm(english),id);}
    const mapped=records.map(r=>{const district=pick(r,"District","District Name"),facilityId=pick(r,"ID","Facility ID"),facilityCode=pick(r,"Code"),name=pick(r,"Name (Bangla)","Name Bangla","Name"),type=pick(r,"Type","Facility Type"),active=norm(pick(r,"Active","Is Active","Status"));const isActive=!active||["yes","1","true","active","y"].includes(active);return {name,category:categoryFor(type),district_id:districtMap.get(norm(district)),upazila:pick(r,"Upazila"),union_name:pick(r,"Union"),village_or_area:pick(r,"Ward"),address:[pick(r,"City Corporation"),pick(r,"Paurasava")].filter(Boolean).join(", "),description:("DGHS facility type: "+type+"; Facility ID: "+facilityId+"; Facility Code: "+facilityCode+"; English name: "+pick(r,"Name")+"; Active: "+pick(r,"Active")).slice(0,1000),source_name:"DGHS Facility Registry",source_url:"https://hris.mohfw.gov.bd/public/facility-registry/reports/organization-list",source_record_id:facilityCode||facilityId,is_active_source:isActive};});
    inactiveSkipped=mapped.filter(r=>!r.is_active_source).length;
    rows=mapped.filter(r=>r.is_active_source).map(({is_active_source,...r})=>r);
    const invalid=rows.findIndex(r=>!r.name||!r.district_id||!r.source_record_id);if(invalid>=0)throw Error("CSV-এর "+(invalid+2)+" নম্বর সারিতে নাম, জেলা বা Facility Code/ID মেলেনি। জেলা নাম সেবাবন্ধুর ৬৪ জেলার তালিকার সঙ্গে মিলতে হবে।");
    const seen=new Set();rows=rows.filter(r=>{if(seen.has(r.source_record_id)){duplicateSkipped++;return false;}seen.add(r.source_record_id);return true;});
    if(!rows.length)throw Error("আমদানির জন্য কোনো সক্রিয় ও সঠিক রেকর্ড পাওয়া যায়নি।");
   }else{
    const required=["name","category","district_id"];for(const k of required)if(!headers.includes(k))throw Error("CSV header-এ name, category, district_id আবশ্যক। DGHS-এর Export (Excel) ফাইল CSV করে সরাসরি দিতে পারবেন।");
   }
   let inserted=0;
   for(let i=0;i<rows.length;i+=200){
    const batch=rows.slice(i,i+200);const response=await fetch("/api/admin/places",{method:"POST",headers:{"Content-Type":"application/json",...(session?.access_token?{Authorization:"Bearer "+session.access_token}:{})},body:JSON.stringify({records:batch})});const data=await response.json();if(!response.ok)throw Error("সারি "+(i+1)+" থেকে আমদানি থেমেছে: "+(data.error||"ব্যর্থ"));inserted+=Number.isInteger(data.count)?data.count:0;setProgress("প্রক্রিয়া হয়েছে "+Math.min(i+batch.length,rows.length)+" / "+rows.length+" সারি • নতুন "+inserted+"টি");
   }
   const skipped=rows.length-inserted;setMessage((isDghs?"DGHS সরকারি তালিকার ":"")+"সক্রিয় ও সঠিক "+rows.length+"টি সারি প্রক্রিয়া হয়েছে; নতুন যোগ "+inserted+"টি, আগে থেকে থাকায় বাদ "+skipped+"টি"+(isDghs?"। ফাইলের ভেতরের duplicate বাদ "+duplicateSkipped+"টি; নিষ্ক্রিয় রেকর্ড বাদ "+inactiveSkipped+"টি।":"।")+" সব নতুন রেকর্ড Pending—যাচাই ছাড়া জনসাধারণ দেখবেন না।");setFile(null);setProgress("");
  }catch(e){setError(e.message); }finally{setBusy(false);}
 }
 return <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4"><h2 className="text-lg font-extrabold">বাংলাদেশের সরকারি/স্থানীয় তথ্য একসাথে আমদানি</h2><p className="mt-1 text-sm text-base-content/60">DGHS Facility Registry-এর Export (Excel) থেকে CSV করে আপলোড করুন। জেলা মিলিয়ে স্বয়ংক্রিয়ভাবে শ্রেণিবিন্যাস হবে; ২০০টি করে নিরাপদ ব্যাচে আমদানি হবে।</p><a className="link link-primary mt-2 inline-block text-sm" href="https://hris.mohfw.gov.bd/public/facility-registry/reports/organization-list" target="_blank" rel="noreferrer">সরকারি DGHS Facility Registry খুলুন</a><p className="mt-2 break-words text-xs">DGHS CSV-তে ID/Code, Name, Name (Bangla), Type, District, Upazila, Union কলাম রাখুন। অন্য CSV-এর জন্য header: <code>name,category,district_id</code>। সর্বোচ্চ ব্যাচ ২০০; DGHS-এর সম্পূর্ণ তালিকা বড় হলে একাধিক ব্যাচে চলবে। একই DGHS Facility ID পুনরায় দিলে নতুন duplicate তৈরি হবে না; আগে থাকা তথ্য অপরিবর্তিত থাকবে।</p><input className="file-input file-input-bordered mt-3 w-full" type="file" accept=".csv,text/csv" onChange={e=>{setFile(e.target.files?.[0]||null);setError("");setMessage("");setProgress("");}}/><div className="mt-3 flex flex-wrap items-center gap-2"><button className="btn btn-primary btn-sm" disabled={!file||busy} onClick={run}>{busy?"আমদানি হচ্ছে…":"CSV আমদানি করুন"}</button>{file&&<span className="text-xs">{file.name}</span>}</div>{progress&&<p className="mt-2 text-sm">{progress}</p>}{error&&<p className="mt-2 text-sm text-error">{error}</p>}{message&&<div className="mt-2 flex flex-wrap items-center gap-2"><p className="text-sm text-success">{message}</p><button type="button" className="btn btn-outline btn-sm" onClick={()=>window.location.reload()}>তালিকা রিফ্রেশ করুন</button></div>}</section>;
}
