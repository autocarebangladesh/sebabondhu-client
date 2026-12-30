"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { createServiceBooking, getServiceCatalog } from "@/lib/service-api";
import BangladeshLocationFields from "@/components/BangladeshLocationFields";

const initial = { customer_name: "", customer_phone: "", district_id: "", upazila: "", union_name: "", village: "", service_type_id: "", address: "", details: "", preferred_at: "", is_urgent: false, urgency_note: "" };
export default function ServiceBookingPage() {
  const [form, setForm] = useState(initial);
  const [catalog, setCatalog] = useState({ districts: [], services: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);
  useEffect(() => { getServiceCatalog().then(setCatalog).catch(e => setError(e.message)).finally(() => setLoading(false)); }, []);
  const change = e => setForm(p => ({ ...p, [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));
  async function submit(e) {
    e.preventDefault(); setSaving(true); setError("");
    try {
      const payload = { ...form, address: [form.village, form.union_name, form.upazila, form.address].filter(Boolean).join(", "), preferred_at: form.preferred_at ? new Date(form.preferred_at).toISOString() : null };
      const result = await createServiceBooking(payload);
      setBooking(result);
    } catch (e) { setError(e.message); }
    finally { setSaving(false); }
  }
  return <main className="min-h-screen bg-base-200 px-4 py-10"><div className="mx-auto max-w-2xl">
    <Link href="/" className="link link-primary text-sm">← মূল পেজ</Link>
    <section className="mt-4 rounded-3xl bg-base-100 p-6 shadow-xl sm:p-9">
      <span className="badge badge-primary badge-outline">গ্রাহকের জন্য • বিনা OTP</span>
      <h1 className="mt-3 text-3xl font-extrabold">সেবা বুকিং করুন</h1>
      <p className="mt-2 text-base-content/65">নাম, মোবাইল ও কাজের তথ্য দিন। প্রতিনিধি আপনার সঙ্গে যোগাযোগ করবেন।</p>
      {booking ? <div className="alert alert-success mt-7"><div><strong>আপনার বুকিং জমা হয়েছে।</strong><p>বুকিং আইডি: <b>{booking.booking_code}</b></p><p>গ্রাহক নিশ্চিতকরণ কোড: <b className="text-xl tracking-widest">{booking.confirmation_code}</b></p><p className="text-sm">কোডটি গোপন রাখুন। কাজ শেষ হলে নিজে নিশ্চিত করতে এই কোড লাগবে। সেবাদাতাকে কোড দেবেন না।</p><p>বুকিং আইডি, মোবাইল নম্বর ও এই কোড সংরক্ষণ করুন।</p><Link href="/services/track" className="link link-primary">বুকিংয়ের অবস্থা দেখুন →</Link></div></div> :
      <form onSubmit={submit} className="mt-7 grid gap-4">
        <label className="form-control"><span className="label-text mb-1">আপনার নাম *</span><input className="input input-bordered" name="customer_name" value={form.customer_name} onChange={change} minLength={2} maxLength={100} required placeholder="নাম লিখুন"/></label>
        <label className="form-control"><span className="label-text mb-1">মোবাইল নম্বর *</span><input className="input input-bordered" name="customer_phone" value={form.customer_phone} onChange={change} type="tel" inputMode="tel" required placeholder="01XXXXXXXXX"/></label>
        <BangladeshLocationFields districts={catalog.districts} value={form} onChange={setForm} required />
        <label className="form-control"><span className="label-text mb-1">কোন সেবা প্রয়োজন? *</span><select className="select select-bordered" name="service_type_id" value={form.service_type_id} onChange={change} required><option value="">সেবা নির্বাচন করুন</option>{catalog.services.map(s=><option key={s.id} value={s.id}>{s.service_categories?.name_bn ? s.service_categories.name_bn+" — " : ""}{s.name_bn}</option>)}</select></label>
        <label className="form-control"><span className="label-text mb-1">সম্পূর্ণ ঠিকানা *</span><textarea className="textarea textarea-bordered" name="address" value={form.address} onChange={change} minLength={5} maxLength={500} required rows={3} placeholder="বাড়ি নম্বর, রাস্তা, পরিচিত স্থান ইত্যাদি"/></label>
        <label className="form-control"><span className="label-text mb-1">কাজের বিবরণ</span><textarea className="textarea textarea-bordered" name="details" value={form.details} onChange={change} maxLength={2000} rows={3} placeholder="কী সমস্যা বা কী কাজ করাতে চান?"/></label>
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-error/30 bg-error/5 p-4"><input type="checkbox" className="checkbox checkbox-error" name="is_urgent" checked={form.is_urgent} onChange={change}/><span><strong className="text-error">জরুরি সেবা প্রয়োজন</strong><small className="block text-base-content/60">যত দ্রুত সম্ভব যোগাযোগের অনুরোধ যাবে।</small></span></label>
        {form.is_urgent && <label className="form-control"><span className="label-text mb-1">জরুরি সমস্যার বিবরণ</span><textarea className="textarea textarea-bordered" name="urgency_note" value={form.urgency_note} onChange={change} maxLength={500} placeholder="কেন জরুরি, সংক্ষেপে লিখুন"/></label>}
        <label className="form-control"><span className="label-text mb-1">কখন সেবা চান? (ঐচ্ছিক)</span><input className="input input-bordered" type="datetime-local" name="preferred_at" value={form.preferred_at} onChange={change}/></label>
        <p className="rounded-xl bg-base-200 p-3 text-sm text-base-content/70">গ্রাহকের অ্যাকাউন্ট বা OTP লাগবে না। বুকিং আইডি সংরক্ষণ করুন। প্রতিনিধি যোগাযোগ করে পরবর্তী ব্যবস্থা নেবেন।</p>
        {error && <p className="text-sm text-error">{error}</p>}
        <button className="btn btn-primary" disabled={saving || loading || !catalog.districts.length || !catalog.services.length}>{saving ? "জমা হচ্ছে..." : loading ? "তথ্য লোড হচ্ছে..." : "সেবা বুকিং জমা দিন"}</button>
      </form>}
    </section>
  </div></main>;
}
