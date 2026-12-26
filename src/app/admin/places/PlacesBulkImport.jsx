"use client";
import {useState} from "react";
function parseCSV(source){
 const rows=[];let row=[],field="",quoted=false;
 for(let i=0;i<source.length;i++){const c=source[i],n=source[i+1];if(c==='"'&&quoted&&n==='"'){field+='"';i++;}else if(c==='"'){quoted=!quoted;}else if(c===","&&!quoted){row.push(field.trim());field="";}else if((c==="\n"||c==="\r")&&!quoted){if(c==="\r"&&n==="\n")i++;row.push(field.trim());if(row.some(Boolean))rows.push(row);row=[];field="";}else field+=c;}
 if(quoted)throw Error("CSV-তে quotation mark জোড়া নেই; ফাইলটি ঠিক করুন।");row.push(field.trim());if(row.some(Boolean))rows.push(row);
 if(rows.length<2)throw Error("CSV-তে header ও অন্তত একটি তথ্যের সারি থাকতে হবে।");
 const headers=rows[0].map(x=>x.replace(/^\uFEFF/,"").trim());
 if(new Set(headers).size!==headers.length)throw Error("CSV header-এ একই নামের কলাম একাধিকবার আছে।");
 const required=["name","category","district_id"];
 for(const key of required)if(!headers.includes(key))throw Error("CSV header-এ "+key+" কলাম আবশ্যক।");
 return rows.slice(1).filter(r=>r.some(Boolean)).map((r,i)=>Object.fromEntries(headers.map((h,j)=>[h,r[j]||""])));
}
export default function PlacesBulkImport(){
 const [file,setFile]=useState(null),[busy,setBusy]=useState(false),[message,setMessage]=useState(""),[error,setError]=useState("");
 async function run(){if(!file)return;setBusy(true);setError("");setMessage("");try{const records=parseCSV(await file.text());if(records.length>200)throw Error("একটি ফাইলে সর্বোচ্চ ২০০টি সারি দিন।");const session=JSON.parse(localStorage.getItem("sebabondhu-auth")||"null");const response=await fetch("/api/admin/places",{method:"POST",headers:{"Content-Type":"application/json",...(session?.access_token?{Authorization:"Bearer "+session.access_token}:{})},body:JSON.stringify({records})});const data=await response.json();if(!response.ok)throw Error(data.error||"আমদানি ব্যর্থ হয়েছে");setMessage(data.message+" মোট "+data.count+"টি সারি যোগ হয়েছে।");setFile(null);}catch(e){setError(e.message);}finally{setBusy(false);}}
 return <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-4"><h2 className="text-lg font-extrabold">CSV দিয়ে একসাথে তথ্য যোগ</h2><p className="mt-1 text-sm text-base-content/60">প্রতি ফাইলে সর্বোচ্চ ২০০টি স্থান। সব নতুন তথ্য প্রথমে Pending থাকবে—যাচাই করে প্রকাশ করতে হবে।</p><a className="link link-primary mt-2 inline-block text-sm" href="/templates/sebabondhu-local-places-template.csv" download>CSV নমুনা ফাইল ডাউনলোড করুন</a><p className="mt-2 break-words text-xs">প্রয়োজনীয় header: <code>name,category,district_id</code>। ঐচ্ছিক: <code>upazila,union_name,village_or_area,address,phone,alternate_phone,latitude,longitude,google_maps_url,opening_hours,description,source_name,source_url</code>। Category ইংরেজি code হবে; district_id হলো জেলার UUID।</p><input className="file-input file-input-bordered mt-3 w-full" type="file" accept=".csv,text/csv" onChange={e=>{setFile(e.target.files?.[0]||null);setError("");setMessage("");}}/><div className="mt-3 flex flex-wrap items-center gap-2"><button className="btn btn-primary btn-sm" disabled={!file||busy} onClick={run}>{busy?"আমদানি হচ্ছে…":"CSV আমদানি করুন"}</button>{file&&<span className="text-xs">{file.name}</span>}</div>{error&&<p className="mt-2 text-sm text-error">{error}</p>}{message&&<div className="mt-2 flex flex-wrap items-center gap-2"><p className="text-sm text-success">{message}</p><button type="button" className="btn btn-outline btn-sm" onClick={()=>window.location.reload()}>তালিকা রিফ্রেশ করুন</button></div>}</section>;
}
