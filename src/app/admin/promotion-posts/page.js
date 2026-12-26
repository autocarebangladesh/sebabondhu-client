"use client";
import {useEffect,useState} from "react";
import Link from "next/link";

export default function PromotionPostsAdmin(){
 const [data,setData]=useState({posts:[],reports:[],districts:[]});
 const [form,setForm]=useState({title:"",body:"",image_url:"",target_all_districts:true,target_district_ids:[]});
 const [imageFile,setImageFile]=useState(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[message,setMessage]=useState("");
 async function call(url,opts={}){const token=localStorage.getItem("access-token");const r=await fetch(url,{...opts,headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{}),...(opts.headers||{})}});const d=await r.json();if(!r.ok)throw Error(d.error||"অনুরোধ ব্যর্থ");return d;}
 async function load(){try{setData(await call("/api/admin/promotion-posts"))}catch(e){setError(e.message)}}
 useEffect(()=>{load()},[]);
 async function publish(e){
  e.preventDefault();setBusy(true);setError("");setMessage("");
  try{
   let image_url=form.image_url.trim();
   if(imageFile){
    const token=localStorage.getItem("access-token"),body=new FormData();body.append("file",imageFile);
    const uploaded=await fetch("/api/admin/promotion-posts/upload",{method:"POST",headers:token?{Authorization:"Bearer "+token}:{},body});
    const result=await uploaded.json();if(!uploaded.ok)throw Error(result.error||"ছবি আপলোড ব্যর্থ হয়েছে।");
    image_url=result.image_url;
   }
   await call("/api/admin/promotion-posts",{method:"POST",body:JSON.stringify({...form,image_url})});
   setForm({title:"",body:"",image_url:"",target_all_districts:true,target_district_ids:[]});setImageFile(null);
   const picker=document.getElementById("promotion-image-file");if(picker)picker.value="";
   setMessage("পোস্ট প্রকাশ হয়েছে। নির্ধারিত জেলার অফিসাররা দেখতে পাবেন।");await load();
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }
 async function changeStatus(id,status){setBusy(true);setError("");try{await call("/api/admin/promotion-posts",{method:"PATCH",body:JSON.stringify({id,status})});await load()}catch(e){setError(e.message)}finally{setBusy(false)}}
 return <main className="min-h-screen bg-base-200 px-4 py-8"><div className="mx-auto max-w-6xl"><Link href="/admin" className="link link-primary">← অ্যাডমিন</Link><h1 className="mt-4 text-3xl font-bold">কোম্পানির প্রচার পোস্ট</h1><p className="mt-2 text-sm text-base-content/65">অ্যাডমিন পোস্ট ও ছবি যোগ করবেন; অফিসাররা নিজেদের ড্যাশবোর্ডে দেখে শেয়ার করবেন।</p>{error&&<div className="alert alert-error mt-4">{error}</div>}{message&&<div className="alert alert-success mt-4">{message}</div>}
 <form onSubmit={publish} className="mt-6 grid gap-4 rounded-2xl bg-base-100 p-5 shadow"><h2 className="text-xl font-bold">নতুন পোস্ট তৈরি করুন</h2><input className="input input-bordered w-full" placeholder="পোস্টের শিরোনাম" required minLength={3} value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/><textarea className="textarea textarea-bordered min-h-36 w-full" placeholder="পোস্টের লেখা" required minLength={10} value={form.body} onChange={e=>setForm({...form,body:e.target.value})}/>
 <label className="form-control gap-1"><span className="label-text">পোস্টারের ছবি আপলোড (JPG / PNG / WebP, সর্বোচ্চ ৫ MB)</span><input id="promotion-image-file" type="file" accept="image/jpeg,image/png,image/webp" className="file-input file-input-bordered w-full" onChange={e=>setImageFile(e.target.files?.[0]||null)}/></label>
 <input className="input input-bordered w-full" placeholder="অথবা ছবির HTTPS লিংক দিন" value={form.image_url} onChange={e=>setForm({...form,image_url:e.target.value})}/>{imageFile&&<p className="text-sm text-success">নির্বাচিত ছবি: {imageFile.name}</p>}
 <label className="flex items-center gap-2"><input type="checkbox" className="checkbox" checked={form.target_all_districts} onChange={e=>setForm({...form,target_all_districts:e.target.checked,target_district_ids:[]})}/> সব জেলার অফিসারদের দেখান</label>{!form.target_all_districts&&<div className="grid max-h-56 grid-cols-2 gap-2 overflow-auto rounded-xl border p-3 sm:grid-cols-4">{data.districts.map(d=><label key={d.id} className="flex items-center gap-2 text-sm"><input type="checkbox" className="checkbox checkbox-sm" checked={form.target_district_ids.includes(d.id)} onChange={e=>setForm({...form,target_district_ids:e.target.checked?[...form.target_district_ids,d.id]:form.target_district_ids.filter(x=>x!==d.id)})}/>{d.district_name}</label>)}</div>}<button className="btn btn-primary" disabled={busy}>{busy?"প্রকাশ হচ্ছে...":"পোস্ট প্রকাশ করুন"}</button></form>
 <section className="mt-8"><h2 className="text-xl font-bold">প্রকাশিত ও পুরোনো পোস্ট ({data.posts.length})</h2><div className="mt-3 grid gap-3">{data.posts.map(p=><article key={p.id} className="rounded-xl bg-base-100 p-4 shadow-sm"><div className="flex flex-wrap items-center justify-between gap-2"><strong>{p.title}</strong><span className="badge">{p.status}</span></div>{p.image_url&&<img src={p.image_url} alt={p.title} className="mt-3 max-h-64 w-full rounded-xl object-contain"/>}<p className="mt-2 whitespace-pre-wrap text-sm">{p.body}</p><div className="mt-3 flex gap-2">{p.status!=="published"&&<button className="btn btn-sm btn-success" onClick={()=>changeStatus(p.id,"published")}>প্রকাশ করুন</button>}{p.status!=="archived"&&<button className="btn btn-sm btn-outline" onClick={()=>changeStatus(p.id,"archived")}>আর্কাইভ</button>}</div></article>)}</div></section>
 <section className="mt-8"><h2 className="text-xl font-bold">অফিসারদের শেয়ার রিপোর্ট ({data.reports.length})</h2><div className="mt-3 grid gap-2">{data.reports.map(r=><div key={r.id} className="rounded-xl bg-base-100 p-4 text-sm"><strong>{r.representative?.full_name||"অফিসার"} — {r.group_name||"গ্রুপের নাম দেওয়া হয়নি"}</strong><p>মোবাইল: {r.representative?.phone||"—"} · পোস্ট: {r.post_id} · মাধ্যম: {r.platform} · রিপোর্ট: {new Date(r.reported_at).toLocaleString("bn-BD")}</p>{r.post_url&&<a className="link link-primary" href={r.post_url} target="_blank" rel="noreferrer">শেয়ারের লিংক দেখুন</a>}</div>)}</div></section>
 </div></main>;
}
