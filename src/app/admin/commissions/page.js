"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

async function request(method = "GET", body) {
  const token = localStorage.getItem("access-token");
  const response = await fetch("/api/admin/commissions", { method, headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: body ? JSON.stringify(body) : undefined, cache: "no-store" });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "অনুরোধ ব্যর্থ হয়েছে।");
  return data;
}
const money = (n) => "৳" + Number(n || 0).toLocaleString("bn-BD", { maximumFractionDigits: 2 });
const groups = { household: "বাসাবাড়ির সেবা", vehicle: "গাড়ি ও বাইক", transport_agriculture: "পরিবহন ও কৃষি", labor: "শ্রমিকের কাজ", other: "অন্যান্য" };
export default function CommissionAdminPage() {
  const { data: session, isPending } = authClient.useSession();
  const [ledger, setLedger] = useState([]);
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try { const data = await request(); setLedger(data.ledger || []); setRules(data.rules || []); }
    catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (session?.user) load(); else if (!isPending) setLoading(false); }, [session?.user?.id, isPending, load]);
  async function settle(id, status) {
    setBusy(id); setError(""); setMessage("");
    try { const data = await request("PATCH", { id, payment_status: status }); setMessage(data.message); await load(); }
    catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }
  const due = ledger.filter(x => x.payment_status === "due");
  const paid = ledger.filter(x => x.payment_status === "paid");
  const sum = (rows) => rows.reduce((n, x) => n + Number(x.commission_amount || 0), 0);
  return <main className="min-h-screen bg-base-200 px-4 py-8"><div className="mx-auto max-w-6xl">
    <Link href="/admin" className="link link-primary text-sm">← অ্যাডমিন ড্যাশবোর্ড</Link>
    <section className="mt-4 rounded-3xl bg-gradient-to-r from-emerald-950 to-emerald-700 p-6 text-white sm:p-8">
      <p className="text-sm text-emerald-200">SEBABONDHU • OWNER ADMIN</p><h1 className="mt-2 text-3xl font-extrabold">কমিশন ও হিসাব</h1>
      <p className="mt-2 text-sm text-white/75">সেবাদাতার বকেয়া কমিশন দেখুন এবং টাকা পাওয়ার পর পরিশোধিত হিসেবে চিহ্নিত করুন।</p>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-white/70">বকেয়া কমিশন</p><strong className="text-xl">{money(sum(due))}</strong></div>
        <div className="rounded-xl bg-white/10 p-3"><p className="text-xs text-white/70">পরিশোধিত কমিশন</p><strong className="text-xl">{money(sum(paid))}</strong></div>
        <div className="col-span-2 rounded-xl bg-white/10 p-3 sm:col-span-1"><p className="text-xs text-white/70">মোট রেকর্ড</p><strong className="text-xl">{ledger.length.toLocaleString("bn-BD")}</strong></div>
      </div>
    </section>
    {error && <div className="alert alert-error mt-4">{error}</div>}{message && <div className="alert alert-success mt-4">{message}</div>}
    <section className="mt-7 rounded-2xl border border-base-300 bg-base-100 p-5">
      <div className="flex items-center justify-between gap-3"><h2 className="text-xl font-bold">কমিশন নিয়ম</h2><button onClick={load} className="btn btn-outline btn-sm">রিফ্রেশ</button></div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{rules.map(r=><div key={r.id} className="rounded-xl bg-base-200 p-3"><p className="text-sm">{groups[r.service_group] || r.service_group}</p><strong className="text-lg">{Number(r.commission_percent)}%</strong><span className="ml-2 text-xs text-base-content/60">{r.is_active ? "চালু" : "বন্ধ"}</span></div>)}</div>
      <p className="mt-3 text-xs text-base-content/55">বর্তমানে এই পেজে নিয়ম দেখা যায়; হার পরিবর্তনের নিয়ন্ত্রণ এখনো যোগ করা হয়নি।</p>
    </section>
    <section className="mt-7"><h2 className="text-xl font-bold">কমিশন লেজার</h2>
      {isPending || loading ? <p className="py-10 text-center">লোড হচ্ছে...</p> : !session?.user ? <p className="py-8 text-error">Owner Admin লগইন প্রয়োজন।</p> : !ledger.length ? <div className="mt-3 rounded-2xl bg-base-100 p-6 text-base-content/65">এখনো কোনো কমিশন রেকর্ড তৈরি হয়নি। গ্রাহক কাজ সম্পন্ন নিশ্চিত করার পর কমিশন লেজারে রেকর্ড যোগ করার ব্যবস্থা এখনো সংযুক্ত করা বাকি।</div> : <div className="mt-3 grid gap-3 md:grid-cols-2">{ledger.map(x=><article key={x.id} className="rounded-2xl border border-base-300 bg-base-100 p-4">
        <div className="flex items-start justify-between gap-2"><div><strong>{x.provider_profiles?.business_name || "সেবাদাতা"}</strong><p className="text-xs text-base-content/60">{x.bookings?.booking_code} · {x.bookings?.customer_name}</p><p className="text-xs">যোগাযোগ: {x.provider_profiles?.contact_phone || "—"}</p></div><span className={"badge " + (x.payment_status === "paid" ? "badge-success" : x.payment_status === "due" ? "badge-warning" : "badge-ghost")}>{x.payment_status === "paid" ? "পরিশোধিত" : x.payment_status === "due" ? "বকেয়া" : x.payment_status}</span></div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-sm"><div><p className="text-xs text-base-content/55">মোট বিল</p><strong>{money(x.gross_amount)}</strong></div><div><p className="text-xs text-base-content/55">হার</p><strong>{Number(x.commission_percent)}%</strong></div><div><p className="text-xs text-base-content/55">কমিশন</p><strong>{money(x.commission_amount)}</strong></div></div>
        {x.payment_status === "due" && <div className="mt-4 flex gap-2"><button disabled={!!busy} onClick={() => settle(x.id, "paid")} className="btn btn-success btn-sm">{busy === x.id ? "অপেক্ষা..." : "টাকা পেয়েছি — পরিশোধিত"}</button><button disabled={!!busy} onClick={() => settle(x.id, "waived")} className="btn btn-ghost btn-sm">মওকুফ</button></div>}
      </article>)}</div>}
    </section>
  </div></main>;
}
