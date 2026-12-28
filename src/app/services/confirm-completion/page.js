"use client";
import { useState } from "react";
import Link from "next/link";
export default function ConfirmCompletionPage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [confirmationCode, setConfirmationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  async function submit(event) {
    event.preventDefault(); setLoading(true); setError(""); setSuccess("");
    try {
      const response = await fetch("/api/customer/confirm-completion", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ booking_code: code, phone, confirmation_code: confirmationCode }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "নিশ্চিত করা যায়নি।");
      setSuccess(data.message || "কাজ সম্পন্ন নিশ্চিত হয়েছে।");
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  return <main className="min-h-screen bg-base-200 px-4 py-8"><div className="mx-auto max-w-xl">
    <Link href="/services/track" className="link link-primary text-sm">← বুকিং ট্র্যাক</Link>
    <section className="mt-4 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-8">
      <span className="badge badge-success">গ্রাহক নিশ্চিতকরণ</span><h1 className="mt-3 text-3xl font-extrabold">কাজ শেষ হয়েছে?</h1>
      <p className="mt-2 leading-7 text-base-content/65">সেবাদাতা কাজ সম্পন্ন করেছেন এবং চূড়ান্ত বিল ঠিক থাকলে বুকিং আইডি, মোবাইল নম্বর ও বুকিংয়ের সময় পাওয়া গোপন ৮ সংখ্যার কোড দিয়ে নিশ্চিত করুন। নিশ্চিত করার পর কমিশন হিসাব তৈরি হবে।</p>
      {success ? <div className="alert alert-success mt-6">{success}</div> : <form onSubmit={submit} className="mt-6 grid gap-4">
        <label className="form-control"><span className="label-text mb-1 font-semibold">বুকিং আইডি *</span><input className="input input-bordered input-lg" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} required placeholder="SB-XXXXXXXXXX"/></label>
        <label className="form-control"><span className="label-text mb-1 font-semibold">বুকিংয়ের মোবাইল নম্বর *</span><input className="input input-bordered input-lg" type="tel" inputMode="tel" value={phone} onChange={e=>setPhone(e.target.value)} required placeholder="01XXXXXXXXX"/></label><label className="form-control"><span className="label-text mb-1 font-semibold">গ্রাহক নিশ্চিতকরণ কোড *</span><input className="input input-bordered input-lg tracking-widest" inputMode="numeric" pattern="[0-9]{8}" maxLength={8} value={confirmationCode} onChange={e=>setConfirmationCode(e.target.value.replace(/\D/g, "").slice(0,8))} required placeholder="৮ সংখ্যার গোপন কোড"/></label>
        {error && <p className="text-sm text-error" role="alert">{error}</p>}
        <button className="btn btn-success btn-lg w-full" disabled={loading}>{loading ? "যাচাই হচ্ছে..." : "কাজ সম্পন্ন নিশ্চিত করুন"}</button>
      </form>}
      <p className="mt-5 text-xs leading-5 text-base-content/50">কাজ শেষ না হলে নিশ্চিত করবেন না। বিল ভুল হলে আগে সেবাবন্ধু প্রতিনিধির সঙ্গে যোগাযোগ করুন। OTP লাগবে না। গোপন কোডটি সেবাদাতাকে দেবেন না।</p>
    </section>
  </div></main>;
}
