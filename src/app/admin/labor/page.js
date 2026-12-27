"use client";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

async function authorizedFetch(url, options = {}) {
  const token = localStorage.getItem("access-token");
  return fetch(url, { ...options, headers: { ...(options.headers || {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) } });
}
const workerTypes = { daily_laborer: "সাধারণ দিনমজুর", agricultural_worker: "কৃষিশ্রমিক", construction_worker: "নির্মাণশ্রমিক" };

export default function LaborAdminPage() {
  const [data, setData] = useState({ workers: [], jobs: [], representatives: [], applications: [] });
  const [assignments, setAssignments] = useState({});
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
      setData({ workers: result.workers || [], jobs: result.jobs || [], representatives: result.representatives || [], applications: result.applications || [] });
      setAssignments(previous => {
        const next = { ...previous };
        for (const worker of result.workers || []) {
          if (!next[worker.id]) {
            const matching = (result.representatives || []).find(rep => (rep.district_ids || []).includes(worker.district_id));
            next[worker.id] = matching?.id || "";
          }
        }
        return next;
      });
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { load(); }, [load]);

  async function update(kind, id, status) {
    const key = kind + id; setBusy(key); setError(""); setMessage("");
    try {
      const payload = { kind, id, status };
      if (kind === "worker" && status === "verified") payload.representative_id = assignments[id] || "";
      const response = await authorizedFetch("/api/admin/labor-moderation", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "পরিবর্তন করা যায়নি।");
      setMessage(kind === "worker" && status === "verified" ? "শ্রমিক যাচাই হয়েছে এবং নির্বাচিত প্রতিনিধির দায়িত্বে যুক্ত হয়েছে।" : "পরিবর্তন সফল হয়েছে।");
      await load();
    } catch (e) { setError(e.message); }
    finally { setBusy(""); }
  }

  return <main className="min-h-screen bg-base-200 px-4 py-8">
    <div className="mx-auto max-w-6xl">
      <Link href="/admin" className="link link-primary text-sm">← অ্যাডমিন ড্যাশবোর্ড</Link>
      <div className="mt-4 rounded-3xl bg-gradient-to-r from-emerald-950 to-emerald-700 p-7 text-white">
        <p className="text-sm text-emerald-200">SEBABONDHU • OWNER ADMIN</p>
        <h1 className="mt-2 text-3xl font-bold">শ্রমিক ব্যবস্থাপনা</h1>
        <p className="mt-2 text-white/75">শ্রমিক যাচাই করুন, জেলা অনুযায়ী প্রতিনিধি বরাদ্দ করুন এবং কাজের বিজ্ঞপ্তি প্রকাশ করুন।</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <span className="rounded-xl bg-white/15 px-4 py-2">যাচাই অপেক্ষমাণ শ্রমিক: {data.workers.length}</span>
          <span className="rounded-xl bg-white/15 px-4 py-2">নতুন কাজ: {data.jobs.length}</span>
          <span className="rounded-xl bg-white/15 px-4 py-2">শ্রমিকের আবেদন: {data.applications.length}</span>
          <button onClick={load} className="btn btn-sm btn-outline border-white text-white">রিফ্রেশ</button>
        </div>
      </div>
      {error && <div className="alert alert-error mt-5">{error}</div>}
      {message && <div className="alert alert-success mt-5">{message}</div>}
      {loading ? <p className="py-12 text-center">তথ্য লোড হচ্ছে...</p> : <>
        <section className="mt-8">
          <h2 className="text-2xl font-bold">শ্রমিক যাচাই ও প্রতিনিধি বরাদ্দ</h2>
          <p className="mt-1 text-sm text-base-content/65">প্রতিনিধি শুধু নিজের দায়িত্বের জেলার শ্রমিকের হয়ে পরবর্তী সময়ে কাজে আবেদন করতে পারবেন।</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.workers.map(w => {
              const eligible = data.representatives.filter(rep => (rep.district_ids || []).includes(w.district_id));
              return <article key={w.id} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
                <div className="flex items-start justify-between gap-3"><h3 className="text-lg font-bold">{w.full_name}</h3><span className="badge badge-warning">যাচাই অপেক্ষমাণ</span></div>
                <p className="mt-2 text-sm">{workerTypes[w.worker_type] || w.worker_type}</p>
                <p className="text-sm">মোবাইল: {w.phone}</p>
                <p className="text-sm">এলাকা: {w.districts?.district_name || ""}, {w.upazila}, {w.union_name || ""}, {w.village || ""}</p>
                <p className="mt-2 text-sm">দক্ষতা: {Array.isArray(w.skills) ? w.skills.join(", ") : w.skills || "উল্লেখ নেই"}</p>
                <p className="text-sm">চাহিদার মজুরি: {w.daily_wage_min ? "৳" + w.daily_wage_min + " / দিন" : "উল্লেখ নেই"}</p>
                <label className="form-control mt-4">
                  <span className="label-text mb-1">এই জেলার দায়িত্বপ্রাপ্ত প্রতিনিধি</span>
                  <select className="select select-bordered" value={assignments[w.id] || ""} onChange={e => setAssignments(p => ({ ...p, [w.id]: e.target.value }))}>
                    <option value="">প্রতিনিধি নির্বাচন করুন</option>
                    {eligible.map(rep => <option key={rep.id} value={rep.id}>{rep.full_name} · {rep.phone}</option>)}
                  </select>
                </label>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button disabled={!!busy || !assignments[w.id]} onClick={() => update("worker", w.id, "verified")} className="btn btn-success btn-sm">{busy === "worker" + w.id ? "অপেক্ষা..." : "যাচাই + প্রতিনিধি বরাদ্দ"}</button>
                  <button disabled={!!busy} onClick={() => update("worker", w.id, "rejected")} className="btn btn-error btn-outline btn-sm">বাতিল</button>
                </div>
                {!eligible.length && <p className="mt-2 text-xs text-error">এই জেলায় সক্রিয় প্রতিনিধি নেই। আগে প্রতিনিধি যোগ করুন।</p>}
              </article>;
            })}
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
        <section className="mt-10">
          <h2 className="text-2xl font-bold">শ্রমিকের আবেদন যাচাই</h2>
          <p className="mt-1 text-sm text-base-content/65">প্রতিনিধির মাধ্যমে আসা যাচাইকৃত শ্রমিকের আবেদন গ্রহণ করলে প্রয়োজনীয় লোকসংখ্যা পূরণে কাজটি নির্ধারিত হবে।</p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {data.applications.map(a => <article key={a.id} className="rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm">
              <span className="badge badge-warning">অপেক্ষমাণ আবেদন</span>
              <h3 className="mt-2 text-lg font-bold">{a.worker_profiles?.full_name || "শ্রমিক"}</h3>
              <p className="text-sm">মোবাইল: {a.worker_profiles?.phone || "—"} · {workerTypes[a.worker_profiles?.worker_type] || a.worker_profiles?.worker_type}</p>
              <div className="mt-3 rounded-xl bg-base-200 p-3">
                <b>{a.labor_job_requests?.work_title || "কাজ"}</b>
                <p className="text-sm">কাজের আইডি: {a.labor_job_requests?.job_code || "—"}</p>
                <p className="text-sm">প্রয়োজন: {a.labor_job_requests?.worker_count || 0} জন · বর্তমান অবস্থা: {a.labor_job_requests?.status || "—"}</p>
              </div>
              {a.proposed_wage != null && <p className="mt-2 text-sm">প্রস্তাবিত মজুরি: ৳{a.proposed_wage}</p>}
              <p className="mt-2 text-sm text-base-content/60">{a.message || ""}</p>
              <div className="mt-4 flex gap-2">
                <button disabled={!!busy} onClick={() => update("application", a.id, "accepted")} className="btn btn-success btn-sm">আবেদন গ্রহণ</button>
                <button disabled={!!busy} onClick={() => update("application", a.id, "rejected")} className="btn btn-error btn-outline btn-sm">বাতিল</button>
              </div>
            </article>)}
            {!data.applications.length && <p className="rounded-xl bg-base-100 p-6 text-base-content/60">এখন কোনো শ্রমিকের আবেদন অপেক্ষমাণ নেই।</p>}
          </div>
        </section>
      </>}
      <p className="mt-8 text-xs text-base-content/50">এই প্যানেলটি শুধু অনুমোদিত Owner Admin অ্যাকাউন্ট থেকে ব্যবহার করা যাবে।</p>
    </div>
  </main>;
}
