"use client";
import { useState } from "react";
import Link from "next/link";

const types = [
  ["provider_behavior", "সেবাদাতার আচরণ"],
  ["work_quality", "কাজের মান"],
  ["price", "মূল্য নিয়ে সমস্যা"],
  ["delay", "কাজে দেরি"],
  ["safety", "নিরাপত্তা"],
  ["other", "অন্যান্য"],
];

export default function ComplaintPage() {
  const [form, setForm] = useState({ booking_code: "", contact_phone: "", complaint_type: "other", description: "", website: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const change = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/complaints", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "অভিযোগ জমা দেওয়া যায়নি।");
      setSuccess(data.message || "অভিযোগ জমা হয়েছে।");
      setForm({ booking_code: "", contact_phone: "", complaint_type: "other", description: "", website: "" });
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  return <main className="min-h-screen bg-base-200 px-4 py-8">
    <div className="mx-auto max-w-xl">
      <Link href="/" className="link link-primary text-sm">← মূল পেজ</Link>
      <section className="mt-4 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-8">
        <span className="badge badge-primary">সেবাবন্ধু সহায়তা</span>
        <h1 className="mt-3 text-3xl font-extrabold">অভিযোগ জানান</h1>
        <p className="mt-2 leading-7 text-base-content/65">আপনার বুকিং আইডি ও বুকিংয়ের সময় দেওয়া মোবাইল নম্বর দিয়ে পরিচয় মিলিয়ে অভিযোগ জমা দিন। OTP লাগবে না।</p>
        {success ? <div className="alert alert-success mt-6"><span>{success}</span></div> : <form onSubmit={submit} className="mt-6 grid gap-4">
          <label className="form-control"><span className="label-text mb-1 font-semibold">বুকিং আইডি *</span><input className="input input-bordered input-lg" name="booking_code" value={form.booking_code} onChange={change} required placeholder="SB-XXXXXXXXXX" autoCapitalize="characters" /></label>
          <label className="form-control"><span className="label-text mb-1 font-semibold">বুকিংয়ের মোবাইল নম্বর *</span><input className="input input-bordered input-lg" name="contact_phone" type="tel" inputMode="tel" value={form.contact_phone} onChange={change} required placeholder="01XXXXXXXXX" /></label>
          <label className="form-control"><span className="label-text mb-1 font-semibold">অভিযোগের ধরন *</span><select className="select select-bordered select-lg" name="complaint_type" value={form.complaint_type} onChange={change}>{types.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
          <label className="form-control"><span className="label-text mb-1 font-semibold">সমস্যার বিস্তারিত *</span><textarea className="textarea textarea-bordered min-h-32" name="description" value={form.description} onChange={change} required minLength={10} maxLength={2000} placeholder="কী সমস্যা হয়েছে সহজভাবে লিখুন (কমপক্ষে ১০ অক্ষর)।" /></label>
          <div className="hidden" aria-hidden="true"><label>Website<input name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={change} /></label></div>
          {error && <p className="text-sm text-error" role="alert">{error}</p>}
          <button className="btn btn-primary btn-lg w-full" disabled={loading}>{loading ? "জমা হচ্ছে..." : "অভিযোগ জমা দিন"}</button>
        </form>}
        <p className="mt-5 text-xs leading-5 text-base-content/50">জরুরি বিপদের ক্ষেত্রে স্থানীয় জরুরি সহায়তা নিন। সেবাবন্ধু অভিযোগ জমার পর পর্যালোচনা করবে; তাৎক্ষণিক সমাধানের নিশ্চয়তা নয়।</p>
      </section>
    </div>
  </main>;
}
