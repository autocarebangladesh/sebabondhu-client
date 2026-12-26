"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { laborRequest } from "@/lib/labor-api";

const initial = { full_name:"", phone:"", worker_type:"daily_laborer", district_id:"", upazila:"", union_name:"", village:"", skills:"", daily_wage_min:"", travel_radius_km:"5" };
const workerTypes = [
  { value:"daily_laborer", icon:"🧹", title:"দিনমজুর", voice:"সাধারণ দিনমজুর" },
  { value:"agricultural_worker", icon:"🌾", title:"কৃষিকাজ", voice:"কৃষিশ্রমিক" },
  { value:"construction_worker", icon:"🧱", title:"নির্মাণকাজ", voice:"নির্মাণশ্রমিক" },
];
function speak(text) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "bn-BD";
  window.speechSynthesis.speak(utterance);
}
export default function WorkerRegisterPage() {
 const [form,setForm]=useState(initial),[districts,setDistricts]=useState([]),[loading,setLoading]=useState(false),[error,setError]=useState(""),[result,setResult]=useState(null),[voiceField,setVoiceField]=useState("");
 useEffect(()=>{laborRequest({action:"districts"}).then(x=>setDistricts(x.districts||[])).catch(e=>setError(e.message));},[]);
 const change=e=>setForm(p=>({...p,[e.target.name]:e.target.value}));
 function listen(field,label) {
   const Recognition=window.SpeechRecognition||window.webkitSpeechRecognition;
   if(!Recognition){setError("এই ফোনের ব্রাউজারে বাংলা কথা লিখে নেওয়ার সুবিধা নেই। পাশে থাকা প্রতিনিধি বা পরিচিত কারও সাহায্য নিন।");return;}
   const rec=new Recognition(); rec.lang="bn-BD"; rec.interimResults=false; rec.maxAlternatives=1;
   setVoiceField(field); setError("");
   rec.onresult=e=>setForm(p=>({...p,[field]:e.results[0][0].transcript}));
   rec.onerror=()=>setError("কথা শোনা যায়নি। আবার চেষ্টা করুন অথবা লিখে দিন।");
   rec.onend=()=>setVoiceField("");
   try{rec.start();}catch{setVoiceField("");setError("মাইক্রোফোন চালু করা যায়নি। আবার চেষ্টা করুন।");}
 }
 async function submit(e){e.preventDefault();setError("");setResult(null);setLoading(true);try{setResult(await laborRequest({action:"register_worker",...form}));}catch(e){setError(e.message);}finally{setLoading(false);}}
 return <main className="min-h-screen bg-base-200 px-3 py-5 sm:px-4 sm:py-10"><div className="mx-auto max-w-2xl">
 <Link href="/labor-jobs" className="btn btn-ghost btn-lg mb-3">← ফিরে যান</Link>
 <section className="rounded-3xl bg-base-100 p-5 shadow-xl sm:p-8">
 <div className="flex flex-wrap items-center justify-between gap-3"><span className="badge badge-primary badge-lg">শ্রমিক নিবন্ধন</span><button type="button" onClick={()=>speak("সেবাবন্ধুতে শ্রমিক হিসেবে নাম লেখাতে নিচের ঘরগুলো পূরণ করুন। পড়তে বা লিখতে অসুবিধা হলে পাশে থাকা কাউকে সাহায্য করতে বলুন। নিবন্ধন করতে কোনো টাকা লাগে না।")} className="btn btn-outline btn-lg">🔊 শুনুন</button></div>
 <h1 className="mt-4 text-3xl font-extrabold">কাজ পেতে নাম লেখান</h1>
 <p className="mt-2 text-lg leading-8 text-base-content/70">নিচের ছবি দেখে আপনার কাজ বেছে নিন। পড়তে বা লিখতে না পারলে পরিবারের কাউকে বা সেবাবন্ধুর প্রতিনিধিকে সাহায্য করতে বলুন। নিবন্ধন ফ্রি।</p>
 {result?<div className="alert alert-success mt-6"><div><strong>{result.message}</strong><p>আপনার নিবন্ধন নম্বর: {result.worker_id}</p><p>প্রতিনিধি যাচাই করলে আপনি কাজের আবেদন করতে পারবেন।</p></div></div>:<form onSubmit={submit} className="mt-7 grid gap-5">
 <fieldset><legend className="mb-3 text-xl font-bold">আপনি কী কাজ করেন?</legend><div className="grid grid-cols-1 gap-3 sm:grid-cols-3">{workerTypes.map(t=><button type="button" key={t.value} onClick={()=>setForm(p=>({...p,worker_type:t.value}))} className={"min-h-28 rounded-2xl border-2 p-4 text-center text-lg font-bold "+(form.worker_type===t.value?"border-primary bg-primary/10":"border-base-300 bg-base-100")}><span className="block text-4xl">{t.icon}</span><span>{t.title}</span></button>)}</div></fieldset>
 <label className="form-control"><span className="mb-2 text-lg font-bold">আপনার নাম</span><div className="flex gap-2"><input name="full_name" value={form.full_name} onChange={change} className="input input-bordered input-lg min-w-0 flex-1" required minLength={2} placeholder="নাম লিখুন"/><button type="button" onClick={()=>listen("full_name","নাম")} className="btn btn-outline btn-lg" disabled={voiceField==="full_name"}>🎙️ {voiceField==="full_name"?"শুনছি":"বলুন"}</button></div></label>
 <label className="form-control"><span className="mb-2 text-lg font-bold">মোবাইল নম্বর</span><input name="phone" value={form.phone} onChange={change} className="input input-bordered input-lg w-full" type="tel" inputMode="tel" required placeholder="01XXXXXXXXX"/><span className="text-sm text-base-content/60">নিজের নম্বর না থাকলে পরিবারের বা প্রতিনিধির নম্বর দিন।</span></label>
 <label className="form-control"><span className="mb-2 text-lg font-bold">আপনার জেলা</span><select name="district_id" value={form.district_id} onChange={change} className="select select-bordered select-lg w-full" required><option value="">জেলা বেছে নিন</option>{districts.map(d=><option key={d.id} value={d.id}>{d.district_name}</option>)}</select></label>
 <label className="form-control"><span className="mb-2 text-lg font-bold">আপনার উপজেলা</span><div className="flex gap-2"><input name="upazila" value={form.upazila} onChange={change} className="input input-bordered input-lg min-w-0 flex-1" required placeholder="উপজেলার নাম"/><button type="button" onClick={()=>listen("upazila","উপজেলা")} className="btn btn-outline btn-lg" disabled={voiceField==="upazila"}>🎙️ বলুন</button></div></label>
 <details className="rounded-2xl bg-base-200 p-4"><summary className="cursor-pointer text-lg font-bold">আরও তথ্য দিতে চাই (ঐচ্ছিক)</summary><div className="mt-4 grid gap-4"><label className="form-control"><span className="label-text mb-2">ইউনিয়ন / ওয়ার্ড</span><input name="union_name" value={form.union_name} onChange={change} className="input input-bordered input-lg"/></label><label className="form-control"><span className="label-text mb-2">গ্রাম / মহল্লা</span><input name="village" value={form.village} onChange={change} className="input input-bordered input-lg"/></label><label className="form-control"><span className="label-text mb-2">আপনি আর কী কাজ পারেন?</span><textarea name="skills" value={form.skills} onChange={change} className="textarea textarea-bordered" rows="2" placeholder="যেমন ধান কাটা, মাটি কাটা"/></label><label className="form-control"><span className="label-text mb-2">সর্বনিম্ন দৈনিক মজুরি (টাকা)</span><input name="daily_wage_min" value={form.daily_wage_min} onChange={change} className="input input-bordered input-lg" type="number" min="0"/></label></div></details>
 <div className="rounded-2xl bg-warning/15 p-4 text-base leading-7">⚠️ নিবন্ধন করতে কোনো টাকা লাগে না। কাউকে অগ্রিম টাকা দেবেন না। যাচাইয়ের জন্য প্রতিনিধি আপনার সঙ্গে যোগাযোগ করবেন।</div>
 {error&&<p className="text-error" role="alert">{error}</p>}
 <button disabled={loading||!districts.length} className="btn btn-primary btn-lg min-h-16 w-full text-xl">{loading?"জমা হচ্ছে...":"নিবন্ধন জমা দিন"}</button>
 </form>}
 </section></div></main>;
}
