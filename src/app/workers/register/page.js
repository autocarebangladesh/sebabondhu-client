"use client";

import { useState } from "react";
import Link from "next/link";

const districts = ["ঢাকা","গাজীপুর","নারায়ণগঞ্জ","ময়মনসিংহ","কুমিল্লা","চট্টগ্রাম","রাজশাহী","খুলনা","সিলেট","বরিশাল","রংপুর","অন্যান্য"];

export default function WorkerRegisterPage() {
  const [type, setType] = useState("daily_laborer");
  return (
    <div className="min-h-screen bg-base-200 px-4 py-10">
      <div className="mx-auto max-w-3xl">
        <Link href="/labor-jobs" className="link link-primary text-sm">← শ্রমিকের কাজ</Link>
        <div className="mt-5 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-9">
          <span className="badge badge-primary badge-outline">শ্রমিক নিবন্ধন</span>
          <h1 className="mt-3 text-3xl font-bold">কাজ পেতে নিবন্ধন করুন</h1>
          <p className="mt-2 text-base-content/65">আপনার দক্ষতা ও এলাকার তথ্য দিন। শ্রমিক হিসেবে নিবন্ধনে কোনো অগ্রিম ফি নেই।</p>
          <form className="mt-8 grid gap-5 sm:grid-cols-2" onSubmit={(e)=>e.preventDefault()}>
            <label className="form-control"><span className="label-text mb-2">আপনার নাম *</span><input className="input input-bordered w-full" placeholder="পূর্ণ নাম" required /></label>
            <label className="form-control"><span className="label-text mb-2">মোবাইল নম্বর *</span><input className="input input-bordered w-full" type="tel" placeholder="01XXXXXXXXX" required /></label>
            <label className="form-control sm:col-span-2"><span className="label-text mb-2">কাজের ধরন *</span>
              <select className="select select-bordered w-full" value={type} onChange={e=>setType(e.target.value)}>
                <option value="daily_laborer">সাধারণ দিনমজুর</option><option value="agricultural_worker">কৃষিশ্রমিক</option><option value="construction_worker">নির্মাণশ্রমিক</option>
              </select>
            </label>
            <label className="form-control"><span className="label-text mb-2">জেলা *</span><select className="select select-bordered w-full" required><option value="">জেলা নির্বাচন</option>{districts.map(d=><option key={d}>{d}</option>)}</select></label>
            <label className="form-control"><span className="label-text mb-2">উপজেলা *</span><input className="input input-bordered w-full" placeholder="উপজেলার নাম" required /></label>
            <label className="form-control"><span className="label-text mb-2">ইউনিয়ন / ওয়ার্ড</span><input className="input input-bordered w-full" placeholder="ইউনিয়ন বা ওয়ার্ড" /></label>
            <label className="form-control"><span className="label-text mb-2">গ্রাম / মহল্লা</span><input className="input input-bordered w-full" placeholder="গ্রাম বা মহল্লা" /></label>
            <label className="form-control"><span className="label-text mb-2">দৈনিক প্রত্যাশিত মজুরি (৳)</span><input className="input input-bordered w-full" type="number" min="0" placeholder="যেমন ৬০০" /></label>
            <label className="form-control"><span className="label-text mb-2">কত দূরে কাজে যেতে পারবেন?</span><select className="select select-bordered w-full"><option>নিজ ইউনিয়ন</option><option>নিজ উপজেলা</option><option>নিজ জেলা</option><option>জেলার বাইরে</option></select></label>
            <label className="form-control sm:col-span-2"><span className="label-text mb-2">আপনার দক্ষতা / অভিজ্ঞতা</span><textarea className="textarea textarea-bordered w-full" rows="3" placeholder="যেমন: ধান কাটা, মাটি কাটা, রাজমিস্ত্রির সহকারী..." /></label>
            <div className="sm:col-span-2 rounded-xl bg-base-200 p-4 text-sm text-base-content/70">নিরাপত্তার জন্য নিবন্ধনের পর প্রতিনিধি আপনার ফোন ও পরিচয় যাচাই করতে পারেন। কাউকে অগ্রিম টাকা দেবেন না।</div>
            <button className="btn btn-primary sm:col-span-2" type="button" onClick={()=>alert("নিবন্ধন ফর্মের নকশা তৈরি হয়েছে। ডেটাবেজে জমা দেওয়ার সংযোগ এখনো চালু হয়নি।")}>নিবন্ধন তথ্য জমা দিন</button>
          </form>
        </div>
      </div>
    </div>
  );
}
