"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
const labels = { new: "নতুন", representative_accepted: "প্রতিনিধি গ্রহণ করেছেন", provider_assigned: "সেবাদাতা নির্ধারিত", in_progress: "কাজ চলছে", completed: "সম্পন্ন", cancelled: "বাতিল" };
async function api(options = {}) {
  const token = localStorage.getItem("access-token");
  const response = await fetch("/api/admin/bookings", { ...options, cache: "no-store", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || "অনুরোধ সম্পন্ন হয়নি।");
  return data;
}
export default function AdminBookingsPage() {
  const [data, setData] = useState({ bookings: [], representatives: [], providers: [] });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const load = useCallback(async () => { setLoading(true); setError(""); try { setData(await api()); } catch (e) { setError(e.message); } finally { setLoading(false); } }, []);
  useEffect(() => { load(); }, [load]);
  async function update(b, status, repId = b.assigned_rep_id || "", providerId = b.assigned_provider_id || "", finalAmount = "") {
    setBusy(b.id); setError(""); setMessage("");
    try { const nextStatus = providerId && ["new", "representative_accepted"].includes(status) ? "provider_assigned" : status; const payload = { id: b.id, status: nextStatus, assigned_rep_id: repId || null, assigned_provider_id: providerId || null }; if (finalAmount !== "") payload.final_amount = Number(finalAmount); await api({ method: "PATCH", body: JSON.stringify(payload) }); setMessage("বুকিং ও চূড়ান্ত বিল আপডেট হয়েছে।"); await load(); }
    catch (e) { setError(e.message); } finally { setBusy(""); }
  }
  return <main className="min-h-screen bg-base-200 px-4 py-8"><div className="mx-auto max-w-6xl">
    <Link href="/" className="link link-primary">← মূল পেজ</Link>
    <header className="mt-4 rounded-3xl bg-gradient-to-r from-emerald-950 to-emerald-700 p-6 text-white"><p className="text-sm text-emerald-200">SEBABONDHU • OWNER ADMIN</p><h1 className="mt-2 text-3xl font-extrabold">সেবা বুকিং ব্যবস্থাপনা</h1><p className="mt-2 text-white/75">গ্রাহকের বুকিং দেখুন, প্রতিনিধিকে দায়িত্ব দিন এবং কাজের অবস্থা আপডেট করুন।</p><div className="mt-4 flex flex-wrap gap-3"><span className="rounded-xl bg-white/15 px-4 py-2">মোট বুকিং: {data.bookings.length}</span><span className="rounded-xl bg-white/15 px-4 py-2">নতুন: {data.bookings.filter(x=>x.status==="new").length}</span><button onClick={load} className="btn btn-sm btn-outline border-white text-white">রিফ্রেশ</button><Link href="/admin/labor" className="btn btn-sm btn-warning">শ্রমিক ব্যবস্থাপনা</Link><Link href="/admin/representatives" className="btn btn-sm btn-outline border-white text-white">প্রতিনিধি</Link></div></header>
    {error && <div className="alert alert-error mt-4">{error}</div>}{message && <div className="alert alert-success mt-4">{message}</div>}
    {loading ? <p className="py-12 text-center">বুকিং লোড হচ্ছে...</p> : <section className="mt-6 grid gap-4">{data.bookings.map(b=><article key={b.id} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><span className="badge badge-primary">{labels[b.status] || b.status}</span>{b.is_urgent && <span className="badge badge-error">জরুরি সেবা</span>}<h2 className="mt-2 text-xl font-bold">{b.service_types?.name_bn || "সেবা"}</h2><p className="text-sm text-base-content/60">{b.booking_code} · {b.districts?.district_name || ""}</p></div><span className="text-xs text-base-content/50">{new Date(b.created_at).toLocaleString("bn-BD")}</span></div>
      <div className="mt-3 grid gap-1 text-sm sm:grid-cols-2"><p>গ্রাহক: <b>{b.customer_name}</b></p><p>মোবাইল: <a className="link link-primary" href={`tel:${b.customer_phone}`}>{b.customer_phone}</a></p><p className="sm:col-span-2">ঠিকানা: {b.address}</p>{b.details && <p className="sm:col-span-2">বিবরণ: {b.details}</p>}{b.is_urgent && <p className="sm:col-span-2 font-semibold text-error">জরুরি কারণ: {b.urgency_note || "দ্রুত যোগাযোগ প্রয়োজন"}</p>}{b.preferred_at && <p>পছন্দের সময়: {new Date(b.preferred_at).toLocaleString("bn-BD")}</p>}</div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"><label className="form-control"><span className="label-text mb-1">দায়িত্বপ্রাপ্ত প্রতিনিধি</span><select id={`rep-${b.id}`} defaultValue={b.assigned_rep_id || ""} className="select select-bordered"><option value="">প্রতিনিধি নির্বাচন</option>{data.representatives.map(r=><option key={r.id} value={r.id}>{r.full_name} — {r.phone}</option>)}</select></label><label className="form-control"><span className="label-text mb-1">বুকিংয়ের অবস্থা</span><select id={`status-${b.id}`} defaultValue={b.status} className="select select-bordered">{Object.entries(labels).map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label><label className="form-control"><span className="label-text mb-1">অনুমোদিত সেবাদাতা</span><select id={`provider-${b.id}`} defaultValue={b.assigned_provider_id || ""} className="select select-bordered"><option value="">সেবাদাতা নির্বাচন</option>{data.providers.filter(x=>x.district_id===b.district_id).map(x=><option key={x.id} value={x.id}>{x.business_name} — {x.contact_phone}</option>)}</select></label><label className="form-control"><span className="label-text mb-1">চূড়ান্ত বিল (৳)</span><input id={`amount-${b.id}`} type="number" min="0" max="10000000" step="0.01" defaultValue={b.final_amount ?? ""} placeholder="কাজ শেষে লিখুন" className="input input-bordered"/></label><button disabled={busy===b.id} onClick={()=>update(b,document.getElementById(`status-${b.id}`).value,document.getElementById(`rep-${b.id}`).value,document.getElementById(`provider-${b.id}`).value,document.getElementById(`amount-${b.id}`).value)} className="btn btn-primary self-end">{busy===b.id?"সংরক্ষণ...":"আপডেট"}</button></div>
    </article>)}{!data.bookings.length && <p className="rounded-xl bg-base-100 p-8 text-center text-base-content/60">এখনো কোনো সেবা বুকিং নেই।</p>}</section>}
  </div></main>;
}
