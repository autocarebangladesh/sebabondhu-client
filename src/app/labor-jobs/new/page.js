"use client";

import Link from "next/link";

export default function NewLaborJobPage() {
  return (
    <div className="min-h-screen bg-base-200 px-4 py-10">
      <div className="mx-auto max-w-3xl"><Link href="/labor-jobs" className="link link-primary text-sm">← কাজের তালিকায় ফিরুন</Link>
        <div className="mt-5 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-9">
          <span className="badge badge-primary badge-outline">গ্রাহকের জন্য</span><h1 className="mt-3 text-3xl font-bold">শ্রমিকের কাজ পোস্ট করুন</h1><p className="mt-2 text-base-content/65">কাজের বিবরণ, স্থান, তারিখ ও মজুরি পরিষ্কারভাবে উল্লেখ করুন।</p>
          <form className="mt-8 grid gap-5 sm:grid-cols-2" onSubmit={e=>e.preventDefault()}>
            <label className="form-control"><span className="label-text mb-2">আপনার নাম *</span><input className="input input-bordered" required placeholder="নাম" /></label>
            <label className="form-control"><span className="label-text mb-2">মোবাইল নম্বর *</span><input className="input input-bordered" required type="tel" placeholder="01XXXXXXXXX" /></label>
            <label className="form-control sm:col-span-2"><span className="label-text mb-2">কাজের শিরোনাম *</span><input className="input input-bordered" required placeholder="যেমন: জমিতে ধান কাটার জন্য ৫ জন শ্রমিক প্রয়োজন" /></label>
            <label className="form-control"><span className="label-text mb-2">কাজের ধরন *</span><select className="select select-bordered"><option>সাধারণ দিনমজুর</option><option>কৃষিশ্রমিক</option><option>নির্মাণশ্রমিক</option></select></label>
            <label className="form-control"><span className="label-text mb-2">কতজন শ্রমিক প্রয়োজন? *</span><input className="input input-bordered" type="number" min="1" required placeholder="যেমন ৫" /></label>
            <label className="form-control"><span className="label-text mb-2">জেলা *</span><input className="input input-bordered" required placeholder="জেলার নাম" /></label>
            <label className="form-control"><span className="label-text mb-2">উপজেলা / ইউনিয়ন *</span><input className="input input-bordered" required placeholder="এলাকার নাম" /></label>
            <label className="form-control"><span className="label-text mb-2">কাজের তারিখ *</span><input className="input input-bordered" type="date" required /></label>
            <label className="form-control"><span className="label-text mb-2">কত দিনের কাজ?</span><input className="input input-bordered" type="number" min="1" placeholder="দিন" /></label>
            <label className="form-control"><span className="label-text mb-2">মজুরি (প্রতি শ্রমিক/দিন, ৳) *</span><input className="input input-bordered" type="number" min="1" required placeholder="যেমন ৬০০" /></label>
            <label className="form-control"><span className="label-text mb-2">কাজের ঠিকানা</span><input className="input input-bordered" placeholder="গ্রাম, বাজার বা পরিচিত স্থান" /></label>
            <label className="form-control sm:col-span-2"><span className="label-text mb-2">কাজের বিস্তারিত *</span><textarea className="textarea textarea-bordered" rows="4" required placeholder="কী কাজ, কখন শুরু, খাবার/যাতায়াতের ব্যবস্থা আছে কি না লিখুন" /></label>
            <div className="sm:col-span-2 rounded-xl bg-base-200 p-4 text-sm text-base-content/70">শ্রমিকের মজুরি ও কাজের শর্ত আগে থেকেই ঠিক করুন। কাজের জন্য শ্রমিকের কাছ থেকে অগ্রিম ফি নেওয়া হবে না।</div>
            <button type="button" className="btn btn-primary sm:col-span-2" onClick={()=>alert("কাজ পোস্টের ফর্ম প্রস্তুত। বাস্তবে পোস্ট সংরক্ষণের ডেটাবেজ সংযোগ এখনো চালু হয়নি।")}>কাজ পোস্ট করুন</button>
          </form>
        </div>
      </div>
    </div>
  );
}
