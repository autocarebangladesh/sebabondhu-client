"use client";
import { useState } from "react";
import Link from "next/link";
import { trackServiceBooking } from "@/lib/service-api";
const statusLabels = { new: "নতুন — প্রতিনিধি গ্রহণের অপেক্ষায়", representative_accepted: "প্রতিনিধি গ্রহণ করেছেন", provider_assigned: "সেবাদাতা নির্ধারিত", in_progress: "কাজ চলছে", completed: "কাজ সম্পন্ন", cancelled: "বাতিল" };
export default function TrackServicePage() {
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e) {
    e.preventDefault(); setLoading(true); setError(""); setBooking(null);
    try { setBooking(await trackServiceBooking(code, phone)); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }
  return <main className="min-h-screen bg-base-200 px-4 py-10"><div className="mx-auto max-w-xl">
    <Link href="/" className="link link-primary text-sm">← মূল পেজ</Link>
    <section className="mt-4 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-9">
      <h1 className="text-3xl font-extrabold">বুকিংয়ের অবস্থা জানুন</h1>
      <p className="mt-2 text-base-content/65">বুকিং আইডি ও বুকিংয়ের সময় দেওয়া মোবাইল নম্বর লিখুন।</p>
      <p className="mt-3 text-sm">সমস্যা হলে <Link href="/complaints/new" className="link link-primary font-semibold">এখানে অভিযোগ জানান</Link>।</p>
      <form onSubmit={submit} className="mt-7 grid gap-4">
        <label className="form-control"><span className="label-text mb-1">বুকিং আইডি *</span><input className="input input-bordered" value={code} onChange={e=>setCode(e.target.value.toUpperCase())} required placeholder="SB-XXXXXXXXXX"/></label>
        <label className="form-control"><span className="label-text mb-1">মোবাইল নম্বর *</span><input className="input input-bordered" type="tel" inputMode="tel" value={phone} onChange={e=>setPhone(e.target.value)} required placeholder="01XXXXXXXXX"/></label>
        {error && <p className="text-sm text-error">{error}</p>}
        <button className="btn btn-primary" disabled={loading}>{loading ? "খোঁজা হচ্ছে..." : "বুকিং খুঁজুন"}</button>
      </form>
      {booking && <div className="mt-6 rounded-2xl bg-base-200 p-5"><span className="badge badge-primary">{statusLabels[booking.status] || booking.status}</span><h2 className="mt-3 text-xl font-bold">{booking.service}</h2><p className="mt-2 text-sm">বুকিং আইডি: {booking.booking_code}</p><p className="text-sm">জেলা: {booking.district}</p><p className="text-sm">সর্বশেষ আপডেট: {new Date(booking.updated_at).toLocaleString("bn-BD")}</p>{booking.status === "completed" && <Link href="/services/confirm-completion" className="btn btn-success btn-sm mt-4">কাজ সম্পন্ন নিশ্চিত করুন</Link>}</div>}
    </section>
  </div></main>;
}
