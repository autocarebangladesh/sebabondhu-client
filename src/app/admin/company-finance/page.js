"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";

const ADMIN = "sastrading52@gmail.com";
const money = value => "৳" + Number(value || 0).toLocaleString("bn-BD", { maximumFractionDigits: 2 });
const labels = {
  shop_ad_income: "দোকানের বিজ্ঞাপন আয়",
  sponsor_income: "স্পন্সর আয়",
  transport_income: "পরিবহন আয়",
  other_income: "অন্যান্য আয়",
  other_expense: "অন্যান্য ব্যয়",
};
const dateKey = value => {
  const raw = String(value || "");
  if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(raw)) return raw;
  const parsed = new Date(raw);
  return Number.isNaN(parsed.getTime()) ? "" : new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Dhaka", year: "numeric", month: "2-digit", day: "2-digit" }).format(parsed);
};
const today = () => {
  const now = new Date();
  return new Date(now.getTime() + 6 * 60 * 60 * 1000).toISOString().slice(0, 10);
};
export default function CompanyFinancePage() {
  const { data: session, isPending } = authClient.useSession();
  const [data, setData] = useState({ serviceIncome: [], representativeExpense: [], workforce: [], entries: [], districts: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [period, setPeriod] = useState("month");
  const [districtId, setDistrictId] = useState("");
  const [form, setForm] = useState({ entry_type: "shop_ad_income", amount: "", entry_date: today(), district_id: "", reference_note: "" });
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/company-finance", { cache: "no-store" });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "হিসাব আনা যায়নি।");
      setData(json);
    } catch (e) { setError(e.message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { if (session?.user?.email?.toLowerCase() === ADMIN) load(); else if (!isPending) setLoading(false); }, [session?.user?.email, isPending, load]);

  const report = useMemo(() => {
    const events = [];
    (data.serviceIncome || []).forEach(x => events.push({ kind: "income", category: "service", amount: Number(x.amount), date: dateKey(x.date), district_id: x.district_id }));
    (data.representativeExpense || []).forEach(x => events.push({ kind: "expense", category: "representative", amount: Number(x.amount), date: dateKey(x.date), district_id: x.district_id }));
    (data.workforce || []).forEach(x => events.push({ kind: x.income ? "income" : "expense", category: x.payment_type, amount: Number(x.amount), date: dateKey(x.date), district_id: x.district_id }));
    (data.entries || []).forEach(x => events.push({ kind: x.entry_type.endsWith("_expense") ? "expense" : "income", category: x.entry_type, amount: Number(x.amount), date: dateKey(x.entry_date), district_id: x.district_id }));
    const now = today();
    const month = now.slice(0, 7);
    const filtered = events.filter(x => {
      const timeOK = period === "all" || (period === "today" ? x.date === now : x.date.startsWith(month));
      return timeOK && (!districtId || x.district_id === districtId);
    });
    const sum = (kind, category) => filtered.filter(x => x.kind === kind && (!category || x.category === category)).reduce((n, x) => n + x.amount, 0);
    const workforceIncome = sum("income", "customer_collection");
    const workforceCosts = ["worker_wage", "travel", "other_cost", "refund"].reduce((n, c) => n + sum("expense", c), 0);
    const totalIncome = sum("income");
    const monthlyIncome = events.filter(x => x.kind === "income" && x.date.startsWith(month)).reduce((n, x) => n + x.amount, 0);
    const totalExpense = sum("expense");
    const group = keyFn => {
      const map = new Map();
      filtered.forEach(x => {
        const key = keyFn(x);
        if (!key) return;
        const row = map.get(key) || { key, income: 0, expense: 0 };
        row[x.kind] += x.amount;
        map.set(key, row);
      });
      return [...map.values()].sort((a, b) => b.key.localeCompare(a.key));
    };
    const timeRows = group(x => period === "today" ? x.date : period === "month" ? x.date : x.date.slice(0, 7));
    const groupedDistricts = new Map(group(x => x.district_id || "unassigned").map(row => [row.key, row]));
    const districtRows = data.districts.map(d => {
      const row = groupedDistricts.get(d.id) || { key: d.id, income: 0, expense: 0 };
      const hasActiveRep = (data.representatives || []).some(rep => rep.is_active && (rep.district_ids || []).includes(d.id));
      return { ...row, name: d.district_name, hasActiveRep };
    }).sort((a,b) => (b.income-b.expense)-(a.income-a.expense));
    return {
      service: sum("income", "service"),
      shop: sum("income", "shop_ad_income"),
      sponsor: sum("income", "sponsor_income"),
      transport: sum("income", "transport_income"),
      otherIncome: sum("income", "other_income"),
      laborCollection: workforceIncome,
      laborProfit: workforceIncome - workforceCosts,
      repExpense: sum("expense", "representative"),
      laborCosts: workforceCosts,
      otherExpense: sum("expense", "other_expense"),
      totalIncome, totalExpense, net: totalIncome - totalExpense,
      timeRows, districtRows, monthlyIncome, activeOfficeCount: districtRows.filter(x => x.hasActiveRep).length,
    };
  }, [data, period, districtId]);

  async function saveEntry(event) {
    event.preventDefault(); setError(""); setMessage("");
    try {
      const response = await fetch("/api/admin/company-finance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error || "রেকর্ড সংরক্ষণ হয়নি।");
      setMessage(json.message || "সংরক্ষণ হয়েছে।");
      setForm({ ...form, amount: "", reference_note: "" });
      await load();
    } catch (e) { setError(e.message); }
  }
  if (isPending) return <main className="p-8">অ্যাকাউন্ট যাচাই হচ্ছে...</main>;
  if (session?.user?.email?.toLowerCase() !== ADMIN) return <main className="mx-auto max-w-xl p-8"><h1 className="text-2xl font-bold">Owner Admin লগইন প্রয়োজন</h1><Link className="btn btn-primary mt-4" href="/login">লগইন</Link></main>;

  const monthlyTarget = 2000000;
  const targetProgress = Math.min(100, (report.monthlyIncome / monthlyTarget) * 100);
  const cards = [
    ["সার্ভিস কমিশন", report.service],
    ["দোকানের বিজ্ঞাপন আয়", report.shop],
    ["স্পন্সর আয়", report.sponsor],
    ["পরিবহন আয়", report.transport],
    ["কোম্পানির শ্রমিক সার্ভিসের লাভ", report.laborProfit],
    ["প্রতিনিধিদের কমিশন ব্যয়", report.repExpense],
    ["মোট আয়", report.totalIncome],
    ["মোট ব্যয়", report.totalExpense],
    ["নিট লাভ", report.net],
  ];
  return <main className="min-h-screen bg-base-200 px-3 py-6 sm:px-6"><div className="mx-auto max-w-7xl">
    <Link href="/admin" className="link link-primary text-sm">← Admin Dashboard</Link>
    <header className="mt-4 rounded-3xl bg-gradient-to-r from-slate-950 to-indigo-800 p-6 text-white sm:p-8">
      <p className="text-sm font-semibold text-indigo-200">SEBABONDHU • OWNER ADMIN</p>
      <h1 className="mt-2 text-3xl font-extrabold">কোম্পানির আয় ও লাভ</h1>
      <p className="mt-2 text-sm text-white/75">সেবাবন্ধুর মাসিক আয়ের লক্ষ্য ২০ লাখ টাকা। ৬৪ জেলার আয় ও প্রতিনিধি কার্যক্রম এক জায়গায় দেখুন।</p>
      <div className="mt-5 rounded-2xl bg-white/10 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2"><span className="text-sm text-white/80">এই মাসের আয়ের লক্ষ্য</span><strong className="text-xl">{money(monthlyTarget)}</strong></div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-white/20"><div className="h-full rounded-full bg-emerald-400" style={{ width: targetProgress + "%" }} /></div>
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-sm"><span>আয় হয়েছে: {money(report.monthlyIncome)}</span><span>{targetProgress.toLocaleString("bn-BD", { maximumFractionDigits: 1 })}%</span><span>বাকি: {money(Math.max(0, monthlyTarget-report.monthlyIncome))}</span></div>
      </div>
      <div className="mt-3 text-sm text-white/75">৬৪ জেলার তালিকা: {data.districts.length.toLocaleString("bn-BD")}টি · সক্রিয় প্রতিনিধি থাকা জেলা: {report.activeOfficeCount.toLocaleString("bn-BD")}টি · প্রতি জেলার গড় লক্ষ্য: {money(monthlyTarget / 64)}</div>
      <div className="mt-5 flex flex-wrap gap-2">
        <button onClick={() => setPeriod("today")} className={"btn btn-sm " + (period === "today" ? "btn-primary" : "btn-outline text-white")}>আজ</button>
        <button onClick={() => setPeriod("month")} className={"btn btn-sm " + (period === "month" ? "btn-primary" : "btn-outline text-white")}>এই মাস</button>
        <button onClick={() => setPeriod("all")} className={"btn btn-sm " + (period === "all" ? "btn-primary" : "btn-outline text-white")}>সব সময়</button>
        <select className="select select-sm select-bordered bg-base-100 text-base-content" value={districtId} onChange={e => setDistrictId(e.target.value)}><option value="">সব জেলা</option>{data.districts.map(d => <option key={d.id} value={d.id}>{d.district_name}</option>)}</select>
        <button onClick={load} className="btn btn-sm btn-ghost text-white">রিফ্রেশ</button>
      </div>
    </header>
    {error && <div className="alert alert-error mt-4">{error}</div>}
    {message && <div className="alert alert-success mt-4">{message}</div>}
    {loading ? <p className="py-12 text-center">হিসাব লোড হচ্ছে...</p> : <>
      <section className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, amount]) => <article key={label} className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm"><p className="text-sm text-base-content/65">{label}</p><strong className="mt-2 block text-2xl">{money(amount)}</strong></article>)}
      </section>
      <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-5">
        <h2 className="text-xl font-bold">নতুন আয় বা ব্যয় যোগ করুন</h2>
        <p className="mt-1 text-sm text-base-content/60">দোকানের বিজ্ঞাপন, স্পন্সর ও পরিবহন আয় এখানে রেকর্ড করুন। শ্রমিক সার্ভিস ও কমিশনের হিসাব সিস্টেম থেকে আসবে।</p>
        <form onSubmit={saveEntry} className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <select className="select select-bordered" value={form.entry_type} onChange={e => setForm({ ...form, entry_type: e.target.value })}>
            <option value="shop_ad_income">দোকানের বিজ্ঞাপন আয়</option><option value="sponsor_income">স্পন্সর আয়</option><option value="transport_income">পরিবহন আয়</option><option value="other_income">অন্যান্য আয়</option><option value="other_expense">অন্যান্য ব্যয়</option>
          </select>
          <input className="input input-bordered" type="number" min="0.01" step="0.01" placeholder="টাকার পরিমাণ" required value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })}/>
          <input className="input input-bordered" type="date" required value={form.entry_date} onChange={e => setForm({ ...form, entry_date: e.target.value })}/>
          <select className="select select-bordered" value={form.district_id} onChange={e => setForm({ ...form, district_id: e.target.value })}><option value="">জেলা (ঐচ্ছিক)</option>{data.districts.map(d => <option key={d.id} value={d.id}>{d.district_name}</option>)}</select>
          <input className="input input-bordered" placeholder="বিবরণ / রেফারেন্স" value={form.reference_note} onChange={e => setForm({ ...form, reference_note: e.target.value })}/>
          <button disabled={loading} className="btn btn-primary sm:col-span-2 lg:col-span-5">হিসাবে যোগ করুন</button>
        </form>
      </section>
      <section className="mt-5 grid gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="text-lg font-bold">{period === "today" ? "আজকের হিসাব" : period === "month" ? "এই মাসের দিনভিত্তিক হিসাব" : "মাসভিত্তিক হিসাব"}</h2>
          {!report.timeRows.length ? <p className="py-6 text-sm text-base-content/60">এই সময়ের কোনো আয়-ব্যয়ের রেকর্ড নেই।</p> : <div className="mt-3 overflow-x-auto"><table className="table table-sm"><thead><tr><th>তারিখ / মাস</th><th>আয়</th><th>ব্যয়</th><th>লাভ</th></tr></thead><tbody>{report.timeRows.map(row => <tr key={row.key}><td>{row.key}</td><td>{money(row.income)}</td><td>{money(row.expense)}</td><td className={row.income-row.expense >= 0 ? "text-success" : "text-error"}>{money(row.income-row.expense)}</td></tr>)}</tbody></table></div>}
        </div>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <h2 className="text-lg font-bold">৬৪ জেলা অফিস ও আয়-ব্যয়</h2><p className="mt-1 text-xs text-base-content/60">এটি ৬৪ জেলার প্রশাসনিক তালিকা; সক্রিয় প্রতিনিধি না থাকলে নিয়োগ বাকি দেখাবে।</p>
          {!report.districtRows.length ? <p className="py-6 text-sm text-base-content/60">জেলাভিত্তিক কোনো রেকর্ড নেই।</p> : <div className="mt-3 max-h-[32rem] overflow-auto"><table className="table table-sm"><thead><tr><th>জেলা / অফিস</th><th>প্রতিনিধি</th><th>আয়</th><th>ব্যয়</th><th>লাভ</th></tr></thead><tbody>{report.districtRows.map(row => <tr key={row.key}><td>{row.name}</td><td><span className={"badge " + (row.hasActiveRep ? "badge-success" : "badge-ghost")}>{row.hasActiveRep ? "সক্রিয়" : "নিয়োগ বাকি"}</span></td><td>{money(row.income)}</td><td>{money(row.expense)}</td><td>{money(row.income-row.expense)}</td></tr>)}</tbody></table></div>}
        </div>
      </section>
      <p className="mt-4 text-xs text-base-content/55">হিসাবে বর্তমানে শুধু বাস্তবে পরিশোধিত সার্ভিস কমিশন ও প্রতিনিধি কমিশন ধরা হয়। শ্রমিক সার্ভিসে গ্রাহকের আদায় আয় এবং কর্মীদের মজুরি, যাতায়াত, অন্যান্য খরচ ব্যয় হিসেবে দেখানো হয়। বিজ্ঞাপন/স্পন্সর/পরিবহন আয় Admin নিজে রেকর্ড করবেন।</p>
    </>}
  </div></main>;
}
