"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { laborRequest } from "@/lib/labor-api";
const initial={customer_name:"",customer_phone:"",district_id:"",upazila:"",union_name:"",village:"",exact_location:"",worker_type:"daily_laborer",work_title:"",work_details:"",worker_count:"1",wage_amount:"",work_date:"",expected_days:""};
export default function NewLaborJobPage(){
 const [form,setForm]=useState(initial),[districts,setDistricts]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState(""),[result,setResult]=useState(null);
 useEffect(()=>{laborRequest({action:"districts"}).then(x=>setDistricts(x.districts||[])).catch(e=>setError(e.message));},[]);
 const change=e=>setForm(p=>({...p,[e.target.name]:e.target.value}));
 async function submit(e){e.preventDefault();setError("");setLoading(true);try{setResult(await laborRequest({action:"create_job",...form}));}catch(e){setError(e.message);}finally{setLoading(false);}}
 return <div className="min-h-screen bg-base-200 px-4 py-10"><div className="mx-auto max-w-3xl"><Link href="/labor-jobs" className="link link-primary text-sm">← কাজের তালিকায় ফিরুন</Link><div className="mt-5 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-9"><span className="badge badge-primary badge-outline">গ্রাহকের জন্য</span><h1 className="mt-3 text-3xl font-bold">শ্রমিকের কাজ পোস্ট করুন</h1><p className="mt-2 text-base-content/65">কাজের বিবরণ, স্থান, তারিখ ও মজুরি পরিষ্কারভাবে উল্লেখ করুন।</p>
 {result?<div className="alert alert-success mt-6"><div><strong>{result.message}</strong><p>কাজের আইডি: {result.job.job_code}</p><p>অবস্থা: যাচাই অপেক্ষমাণ</p><Link href="/labor-jobs/track" className="link link-primary mt-2 inline-block">কাজের অবস্থা দেখুন →</Link></div></div>:<form onSubmit={submit} className="mt-8 grid gap-5 sm:grid-cols-2">
 <label className="form-control"><span className="label-text mb-2">আপনার নাম *</span><input name="customer_name" value={form.customer_name} onChange={change} className="input input-bordered" required minLength={2}/></label>
 <label className="form-control"><span className="label-text mb-2">মোবাইল নম্বর *</span><input name="customer_phone" value={form.customer_phone} onChange={change} className="input input-bordered" required type="tel" placeholder="01XXXXXXXXX"/></label>
 <label className="form-control sm:col-span-2"><span className="label-text mb-2">কাজের শিরোনাম *</span><input name="work_title" value={form.work_title} onChange={change} className="input input-bordered" required minLength={5} placeholder="যেমন: জমিতে ধান কাটার জন্য ৫ জন শ্রমিক প্রয়োজন"/></label>
 <label className="form-control"><span className="label-text mb-2">কাজের ধরন *</span><select name="worker_type" value={form.worker_type} onChange={change} className="select select-bordered"><option value="daily_laborer">সাধারণ দিনমজুর</option><option value="agricultural_worker">কৃষিশ্রমিক</option><option value="construction_worker">নির্মাণশ্রমিক</option></select></label>
 <label className="form-control"><span className="label-text mb-2">কতজন শ্রমিক প্রয়োজন? *</span><input name="worker_count" value={form.worker_count} onChange={change} className="input input-bordered" type="number" min="1" max="500" required/></label>
 <label className="form-control"><span className="label-text mb-2">জেলা *</span><select name="district_id" value={form.district_id} onChange={change} className="select select-bordered" required><option value="">জেলা নির্বাচন</option>{districts.map(d=><option key={d.id} value={d.id}>{d.district_name}</option>)}</select></label>
 <label className="form-control"><span className="label-text mb-2">উপজেলা *</span><input name="upazila" value={form.upazila} onChange={change} className="input input-bordered" required/></label>
 <label className="form-control"><span className="label-text mb-2">ইউনিয়ন / ওয়ার্ড</span><input name="union_name" value={form.union_name} onChange={change} className="input input-bordered"/></label>
 <label className="form-control"><span className="label-text mb-2">গ্রাম / মহল্লা</span><input name="village" value={form.village} onChange={change} className="input input-bordered"/></label>
 <label className="form-control"><span className="label-text mb-2">কাজের তারিখ *</span><input name="work_date" value={form.work_date} onChange={change} className="input input-bordered" type="date" required min={new Date().toISOString().slice(0,10)}/></label>
 <label className="form-control"><span className="label-text mb-2">কত দিনের কাজ?</span><input name="expected_days" value={form.expected_days} onChange={change} className="input input-bordered" type="number" min="1" max="365" placeholder="দিন"/></label>
 <label className="form-control"><span className="label-text mb-2">মজুরি (প্রতি শ্রমিক/দিন, ৳)</span><input name="wage_amount" value={form.wage_amount} onChange={change} className="input input-bordered" type="number" min="0" placeholder="যেমন ৬০০"/></label>
 <label className="form-control"><span className="label-text mb-2">কাজের ঠিকানা / পরিচিত স্থান</span><input name="exact_location" value={form.exact_location} onChange={change} className="input input-bordered" placeholder="গ্রাম, বাজার বা পরিচিত স্থান"/></label>
 <label className="form-control sm:col-span-2"><span className="label-text mb-2">কাজের বিস্তারিত *</span><textarea name="work_details" value={form.work_details} onChange={change} className="textarea textarea-bordered" rows="4" required minLength={5} placeholder="কী কাজ, কখন শুরু, খাবার/যাতায়াতের ব্যবস্থা আছে কি না লিখুন"/></label>
 <div className="sm:col-span-2 rounded-xl bg-base-200 p-4 text-sm text-base-content/70">আপনার বিজ্ঞপ্তি প্রতিনিধি যাচাইয়ের পর প্রকাশ হবে। শ্রমিকের কাছ থেকে অগ্রিম ফি নেওয়া হবে না।</div>
 {error&&<p className="text-error sm:col-span-2">{error}</p>}<button disabled={loading||!districts.length} className="btn btn-primary sm:col-span-2">{loading?"জমা হচ্ছে...":"কাজ পোস্ট করুন"}</button>
 </form>}</div></div></div>;
}
