"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { laborRequest } from "@/lib/labor-api";
const initial = { full_name:"", phone:"", worker_type:"daily_laborer", district_id:"", upazila:"", union_name:"", village:"", skills:"", daily_wage_min:"", travel_radius_km:"5" };
export default function WorkerRegisterPage() {
 const [form,setForm]=useState(initial),[districts,setDistricts]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState(""),[result,setResult]=useState(null);
 useEffect(()=>{laborRequest({action:"districts"}).then(x=>setDistricts(x.districts||[])).catch(e=>setError(e.message));},[]);
 const change=e=>setForm(p=>({...p,[e.target.name]:e.target.value}));
 async function submit(e){e.preventDefault();setError("");setResult(null);setLoading(true);try{setResult(await laborRequest({action:"register_worker",...form}));}catch(e){setError(e.message);}finally{setLoading(false);}}
 return <div className="min-h-screen bg-base-200 px-4 py-10"><div className="mx-auto max-w-3xl"><Link href="/labor-jobs" className="link link-primary text-sm">← শ্রমিকের কাজ</Link><div className="mt-5 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-9"><span className="badge badge-primary badge-outline">শ্রমিক নিবন্ধন</span><h1 className="mt-3 text-3xl font-bold">কাজ পেতে নিবন্ধন করুন</h1><p className="mt-2 text-base-content/65">আপনার দক্ষতা ও এলাকার তথ্য দিন। শ্রমিক হিসেবে নিবন্ধনে কোনো অগ্রিম ফি নেই।</p>
 {result?<div className="alert alert-success mt-6"><div><strong>{result.message}</strong><p>নিবন্ধন নম্বর: {result.worker_id}</p><p>অবস্থা: যাচাই অপেক্ষমাণ</p></div></div>:<form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
 <label className="form-control"><span className="label-text mb-2">আপনার নাম *</span><input name="full_name" value={form.full_name} onChange={change} className="input input-bordered w-full" required minLength={2} placeholder="পূর্ণ নাম"/></label>
 <label className="form-control"><span className="label-text mb-2">মোবাইল নম্বর *</span><input name="phone" value={form.phone} onChange={change} className="input input-bordered w-full" type="tel" required placeholder="01XXXXXXXXX"/></label>
 <label className="form-control sm:col-span-2"><span className="label-text mb-2">কাজের ধরন *</span><select name="worker_type" value={form.worker_type} onChange={change} className="select select-bordered w-full"><option value="daily_laborer">সাধারণ দিনমজুর</option><option value="agricultural_worker">কৃষিশ্রমিক</option><option value="construction_worker">নির্মাণশ্রমিক</option></select></label>
 <label className="form-control"><span className="label-text mb-2">জেলা *</span><select name="district_id" value={form.district_id} onChange={change} className="select select-bordered w-full" required><option value="">জেলা নির্বাচন</option>{districts.map(d=><option key={d.id} value={d.id}>{d.district_name}</option>)}</select></label>
 <label className="form-control"><span className="label-text mb-2">উপজেলা *</span><input name="upazila" value={form.upazila} onChange={change} className="input input-bordered w-full" required placeholder="উপজেলার নাম"/></label>
 <label className="form-control"><span className="label-text mb-2">ইউনিয়ন / ওয়ার্ড</span><input name="union_name" value={form.union_name} onChange={change} className="input input-bordered w-full"/></label>
 <label className="form-control"><span className="label-text mb-2">গ্রাম / মহল্লা</span><input name="village" value={form.village} onChange={change} className="input input-bordered w-full"/></label>
 <label className="form-control"><span className="label-text mb-2">সর্বনিম্ন দৈনিক মজুরি (৳)</span><input name="daily_wage_min" value={form.daily_wage_min} onChange={change} className="input input-bordered w-full" type="number" min="0" placeholder="যেমন ৬০০"/></label>
 <label className="form-control"><span className="label-text mb-2">কত দূরে কাজে যেতে পারবেন?</span><select name="travel_radius_km" value={form.travel_radius_km} onChange={change} className="select select-bordered w-full"><option value="5">৫ কিলোমিটার</option><option value="10">১০ কিলোমিটার</option><option value="25">২৫ কিলোমিটার</option><option value="50">৫০ কিলোমিটার</option><option value="100">১০০ কিলোমিটার</option></select></label>
 <label className="form-control sm:col-span-2"><span className="label-text mb-2">আপনার দক্ষতা / অভিজ্ঞতা</span><textarea name="skills" value={form.skills} onChange={change} className="textarea textarea-bordered w-full" rows="3" placeholder="যেমন: ধান কাটা, মাটি কাটা, রাজমিস্ত্রির সহকারী..."/></label>
 <div className="sm:col-span-2 rounded-xl bg-base-200 p-4 text-sm text-base-content/70">নিবন্ধনের পর প্রতিনিধি আপনার ফোন ও পরিচয় যাচাই করতে পারেন। যাচাই সম্পন্ন না হওয়া পর্যন্ত কাজের আবেদন করা যাবে না। কাউকে অগ্রিম টাকা দেবেন না।</div>
 {error&&<p className="text-error sm:col-span-2">{error}</p>}<button disabled={loading||!districts.length} className="btn btn-primary sm:col-span-2">{loading?"জমা হচ্ছে...":"নিবন্ধন তথ্য জমা দিন"}</button>
 </form>}</div></div></div>;
}
