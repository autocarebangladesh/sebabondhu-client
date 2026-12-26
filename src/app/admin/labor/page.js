"use client";
import { useCallback, useEffect, useState } from "react";
async function authorizedFetch(url, options = {}) { const token = localStorage.getItem("access-token"); return fetch(url, { ...options, headers: { ...(options.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) } }); }
import Link from "next/link";

const workerTypes = { daily_laborer: "সাধারণ দিনমজুর", agricultural_worker: "কৃষিশ্রমিক", construction_worker: "নির্মাণশ্রমিক" };

export default function LaborAdminPage() {
  const [data, setData] = useState({ workers: [], jobs: [] });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await authorizedFetch("/api/admin/labor-moderation", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "তথ্য লোড করা যায়নি।");
      setData({ workers: result.workers || [], jobs: result.jobs || [] });
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function update(kind, id, status) {
    const key = kind + id; setBusy(key); setError(""); setMessage("");
    try {
      const response = await authorizedFetch("/api/admin/labor-moderation", {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, id, status }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "পরিবর্তন করা যায়নি।");
      setMessage("পরিবর্তন সফল হয়েছে।");
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }

  return <main className="min-h-screen bg-base-200 px-4 py-8">
    <div className="mx-auto max-w-6xl">
      <Link href="/" className="link link-primary text-sm">← মূল পেজ</Link>
      <div className="mt-4 rounded-3xl bg-gradient-to-r from-emerald-950 to-emerald-700 p-7 text-white">
        <p className="text-sm text-emerald-200">SEBABONDHU • OWNER ADMIN</p>
        <h1 className="mt-2 text-3xl font-bold">শ্রমিক ব্যবস্থাপনা</h1>
        <p className="mt-2 text-white/75">শ্রমিক যাচাই এবং নতুন কাজের বিজ্ঞপ্তি প্রকাশ করুন।</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <span className="rounded-xl bg-white/15 px-4 py-2">যাচাই অপেক্ষমাণ শ্রমিক: {data.workers.length}</span>
          <span className="rounded-xl bg-white/15 px-4 py-2">নতুন কাজ: {data.jobs.length}</span>
          <button onClick={load} className="btn btn-sm btn-outline border-white text-white">রিফ্রেশ</button>
        </div>
      </div>
      {error && <div className="alert alert-error mt-5">{error}</div>}
      {message && <div className="alert alert-success mt-5">{message}</div>}
      {loading ? <p className="py-12 text-center">তথ্য লোড হচ্ছে...</p> : <>
        <section className="mt-8">
          <h2 className="text-2xl font-bold">শ্রমিক যাচাই</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.workers.map(w => <article key={w.id} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
              <div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold">{w.full_name}</h3><span className="badge badge-warning">যাচাই অপেক্ষমাণ</span></div>
              <p className="mt-2 text-sm">{workerTypes[w.worker_type] || w.worker_type}</p>
              <p className="text-sm">মোবাইল: {w.phone}</p>
              <p className="text-sm">এলাকা: {w.districts?.district_name || ""}, {w.upazila}, {w.union_name || ""}, {w.village || ""}</p>
              <p className="mt-2 text-sm">দক্ষতা: {Array.isArray(w.skills) ? w.skills.join(", ") : w.skills || "উল্লেখ নেই"}</p>
              <p className="text-sm">চাহিদার মজুরি: {w.daily_wage_min ? "৳" + w.daily_wage_min + " / দিন" : "উল্লেখ নেই"}</p>
              <div className="mt-4 flex gap-2">
                <button disabled={!!busy} onClick={() => update("worker", w.id, "verified")} className="btn btn-success btn-sm">{busy === "worker" + w.id ? "অপেক্ষা..." : "যাচাই করে অনুমোদন"}</button>
                <button disabled={!!busy} onClick={() => update("worker", w.id, "rejected")} className="btn btn-error btn-outline btn-sm">বাতিল</button>
              </div>
            </article>)}
            {!data.workers.length && <p className="rounded-xl bg-base-100 p-6 text-base-content/60">এখন কোনো শ্রমিক যাচাইয়ের অপেক্ষায় নেই।</p>}
          </div>
        </section>
        <section className="mt-10">
          <h2 className="text-2xl font-bold">নতুন কাজের বিজ্ঞপ্তি</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.jobs.map(j => <article key={j.id} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-2"><h3 className="text-lg font-bold">{j.work_title}</h3><span className="badge badge-warning">{j.job_code}</span></div>
              <p className="mt-2 text-sm">{workerTypes[j.worker_type] || j.worker_type} · {j.worker_count} জন</p>
              <p className="text-sm">গ্রাহক: {j.customer_name} · {j.customer_phone}</p>
              <p className="text-sm">এলাকা: {j.districts?.district_name || ""}, {j.upazila}, {j.union_name || ""}, {j.village || ""}</p>
              <p className="text-sm">তারিখ: {j.work_date} · মজুরি: {j.wage_amount ? "৳" + j.wage_amount + " / দিন" : "আলোচনা সাপেক্ষ"}</p>
              <p className="mt-2 text-sm text-base-content/70">{j.work_details}</p>
              <div className="mt-4 flex gap-2">
                <button disabled={!!busy} onClick={() => update("job", j.id, "reviewing")} className="btn btn-primary btn-sm">{busy === "job" + j.id ? "অপেক্ষা..." : "যাচাই করে প্রকাশ"}</button>
                <button disabled={!!busy} onClick={() => update("job", j.id, "cancelled")} className="btn btn-error btn-outline btn-sm">বাতিল</button>
              </div>
            </article>)}
            {!data.jobs.length && <p className="rounded-xl bg-base-100 p-6 text-base-content/60">এখন কোনো নতুন কাজ যাচাইয়ের অপেক্ষায় নেই।</p>}
          </div>
        </section>
      </>}
      <p className="mt-8 text-xs text-base-content/50">এই প্যানেলটি শুধু অনুমোদিত Owner Admin ইমেইল থেকে লগইন করলে ব্যবহার করা যাবে।</p>
    </div>
  </main>;
}
