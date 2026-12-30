"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const settingGroups = [
  { key: "site_branding", title: "লোগো ও পরিচিতি", hint: "সাইটের নাম, স্লোগান, লোগো URL ও রঙের মান" },
  { key: "homepage_content", title: "হোমপেজের লেখা", hint: "হোমপেজের শিরোনাম, বর্ণনা ও প্রচার বার্তা" },
  { key: "contact_info", title: "যোগাযোগ", hint: "সহায়তা ফোন, WhatsApp, ইমেইল ও ঠিকানা" },
  { key: "public_notices", title: "নোটিশ ও ঘোষণা", hint: "সাধারণ ঘোষণা এবং জরুরি বার্তা" },
  { key: "platform_features", title: "ফিচার নিয়ন্ত্রণ", hint: "সেবা, দোকান, শ্রমিক ও জরুরি বিভাগের চালু/বন্ধ অবস্থা" },
  { key: "labor_settings", title: "শ্রমিক ও কাজের নিয়ম", hint: "কাজের পোস্ট, আবেদন ও যাচাই-সংক্রান্ত কনফিগারেশন" },
  { key: "booking_settings", title: "বুকিংয়ের নিয়ম", hint: "বুকিং ও সেবা প্রদানের সাধারণ কনফিগারেশন" },
  { key: "representative_settings", title: "প্রতিনিধি ব্যবস্থাপনা", hint: "প্রতিনিধিদের সাধারণ নীতিমালা" }
];
const emptyData = { settings: [], audit: [], categories: [], types: [], commissions: [], representativeRules: [], districts: [] };
export default function AdminSettingsPage() {
  const [data, setData] = useState(emptyData);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/control-center", { cache: "no-store" });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "তথ্য আনা যায়নি।");
      setData(result);
      const next = {};
      for (const group of settingGroups) {
        const saved = result.settings.find(x => x.setting_key === group.key)?.setting_value || {};
        next[group.key] = JSON.stringify(saved, null, 2);
      }
      setDrafts(next);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function send(payload, key) {
    setSaving(key); setMessage(""); setError("");
    try {
      const response = await fetch("/api/admin/control-center", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "সংরক্ষণ করা যায়নি।");
      setMessage(result.message || "সংরক্ষণ হয়েছে।"); await load();
    } catch (e) { setError(e.message); } finally { setSaving(""); }
  }
  function saveSetting(key) {
    try { const value = JSON.parse(drafts[key] || "{}"); return send({ action: "save_setting", key, value }, key); }
    catch { setError("JSON ফরম্যাট ঠিক নেই। কমা, কোটেশন ও ব্র্যাকেট পরীক্ষা করুন।"); }
  }
  function toggle(action, item, extra = {}) {
    return send({ action, id: item.id, is_active: !item.is_active, name_bn: item.name_bn, sort_order: item.sort_order, icon_key: item.icon_key, description: item.description, commission_percent: item.commission_percent, commission_amount: item.commission_amount, ...extra }, action + item.id);
  }
  return <main className="min-h-screen bg-base-200 px-4 py-6 sm:py-9"><div className="mx-auto max-w-6xl">
    <Link href="/admin" className="link link-primary text-sm">← অ্যাডমিন ড্যাশবোর্ড</Link>
    <header className="mt-4 rounded-3xl bg-gradient-to-r from-violet-950 to-violet-700 p-6 text-white sm:p-8"><p className="text-sm font-semibold text-violet-200">SEBABONDHU • OWNER CONTROL</p><h1 className="mt-2 text-3xl font-extrabold">সব সেটিংস এক জায়গায়</h1><p className="mt-2 text-sm text-white/80">সেবা, কমিশন, জেলা ও প্ল্যাটফর্মের কনফিগারেশন নিয়ন্ত্রণ করুন। প্রতিটি পরিবর্তনের রেকর্ড রাখা হয়।</p></header>
    {message && <p role="status" className="mt-4 rounded-xl bg-green-100 p-3 text-green-900">{message}</p>}
    {error && <p role="alert" className="mt-4 rounded-xl bg-red-100 p-3 text-red-900">{error}</p>}
    {loading ? <p className="py-12 text-center">তথ্য লোড হচ্ছে...</p> : <>
      <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl bg-base-100 p-4"><b className="text-2xl">{data.districts.length}</b><p className="text-sm text-base-content/65">জেলা</p></div>
        <div className="rounded-2xl bg-base-100 p-4"><b className="text-2xl">{data.categories.length}</b><p className="text-sm text-base-content/65">সেবা বিভাগ</p></div>
        <div className="rounded-2xl bg-base-100 p-4"><b className="text-2xl">{data.types.length}</b><p className="text-sm text-base-content/65">সেবার ধরন</p></div>
        <div className="rounded-2xl bg-base-100 p-4"><b className="text-2xl">{data.audit.length}</b><p className="text-sm text-base-content/65">সাম্প্রতিক পরিবর্তনের রেকর্ড</p></div>
      </section>
      <section className="mt-7"><h2 className="text-xl font-bold">প্ল্যাটফর্মের সেটিংস</h2><p className="mt-1 text-sm text-base-content/60">প্রতিটি অংশে প্রয়োজনীয় তথ্য JSON আকারে সম্পাদনা করে সংরক্ষণ করুন।</p><div className="mt-3 grid gap-3 lg:grid-cols-2">
        {settingGroups.map(group => <article key={group.key} className="rounded-2xl border border-base-300 bg-base-100 p-4"><h3 className="font-bold">{group.title}</h3><p className="mt-1 text-xs text-base-content/60">{group.hint}</p><textarea className="textarea textarea-bordered mt-3 min-h-36 w-full font-mono text-xs" spellCheck="false" value={drafts[group.key] || "{}"} onChange={e => setDrafts(old => ({ ...old, [group.key]: e.target.value }))} /><button className="btn btn-primary btn-sm mt-2" disabled={!!saving} onClick={() => saveSetting(group.key)}>{saving === group.key ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}</button></article>)}
      </div></section>
      <section className="mt-8"><h2 className="text-xl font-bold">সেবা বিভাগ ও সেবার ধরন</h2><div className="mt-3 grid gap-3 lg:grid-cols-2">{data.categories.map(item => <article key={item.id} className="rounded-2xl bg-base-100 p-4"><div className="flex items-center justify-between gap-3"><div><b>{item.name_bn}</b><p className="text-xs text-base-content/60">{item.name_en || "বাংলা বিভাগ"}</p></div><button className="btn btn-sm btn-outline" disabled={!!saving} onClick={() => toggle("category", item)}>{item.is_active ? "বন্ধ করুন" : "চালু করুন"}</button></div><div className="mt-2 flex flex-wrap gap-2">{data.types.filter(t => t.category_id === item.id).map(t => <button key={t.id} className={"badge cursor-pointer p-3 " + (t.is_active ? "badge-primary" : "badge-ghost")} disabled={!!saving} onClick={() => toggle("service_type", t)} title="চালু/বন্ধ করতে চাপ দিন">{t.name_bn} · {t.is_active ? "চালু" : "বন্ধ"}</button>)}</div></article>)}</div></section>
      <section className="mt-8"><h2 className="text-xl font-bold">কমিশন নিয়ন্ত্রণ</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{data.commissions.map(item => <article key={item.id} className="rounded-2xl bg-base-100 p-4"><b>{item.service_group}</b><p className="text-sm text-base-content/60">বর্তমান কমিশন: {item.commission_percent}%</p><div className="mt-2 flex items-center gap-2"><input aria-label="কমিশন শতাংশ" className="input input-bordered input-sm w-24" type="number" min="0" max="100" step="0.1" value={item.commission_percent} onChange={e => setData(old => ({ ...old, commissions: old.commissions.map(x => x.id === item.id ? { ...x, commission_percent: e.target.value } : x) }))}/><button className="btn btn-primary btn-sm" disabled={!!saving} onClick={() => send({ action: "commission_rule", id: item.id, is_active: item.is_active, commission_percent: item.commission_percent }, "commission" + item.id)}>সংরক্ষণ</button></div></article>)}
      {data.representativeRules.map(item => <article key={item.id} className="rounded-2xl bg-base-100 p-4"><b>{item.activity_name_bn}</b><p className="text-sm text-base-content/60">প্রতিনিধির কমিশন (৳)</p><div className="mt-2 flex items-center gap-2"><input aria-label="প্রতিনিধি কমিশন টাকা" className="input input-bordered input-sm w-28" type="number" min="0" value={item.commission_amount} onChange={e => setData(old => ({ ...old, representativeRules: old.representativeRules.map(x => x.id === item.id ? { ...x, commission_amount: e.target.value } : x) }))}/><button className="btn btn-primary btn-sm" disabled={!!saving} onClick={() => send({ action: "representative_rule", id: item.id, is_active: item.is_active, commission_amount: item.commission_amount }, "rep" + item.id)}>সংরক্ষণ</button></div></article>)}</div></section>
      <section className="mt-8"><h2 className="text-xl font-bold">জেলা চালু বা বন্ধ</h2><p className="mt-1 text-sm text-base-content/60">জেলা বন্ধ করলে নতুন সেবা/তালিকায় প্রভাব পড়তে পারে। সতর্কতার সঙ্গে পরিবর্তন করুন।</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">{data.districts.map(item => <button key={item.id} className={"rounded-xl border p-3 text-left text-sm " + (item.is_active ? "border-base-300 bg-base-100" : "border-amber-300 bg-amber-50 text-amber-900")} disabled={!!saving} onClick={() => { if (window.confirm(item.is_active ? item.district_name + " জেলা বন্ধ করবেন?" : item.district_name + " জেলা চালু করবেন?")) toggle("district", item); }}>{item.district_name}<span className="mt-1 block text-xs">{item.is_active ? "চালু" : "বন্ধ"}</span></button>)}</div></section>
      <section className="mt-8 rounded-2xl bg-base-100 p-4"><h2 className="text-xl font-bold">সাম্প্রতিক Admin পরিবর্তন</h2><div className="mt-3 space-y-2">{data.audit.slice(0,20).map((entry,i) => <div key={i} className="border-b border-base-200 pb-2 text-sm"><b>{entry.action}</b> · {entry.target}<p className="text-xs text-base-content/55">{entry.actor} · {new Date(entry.at).toLocaleString("bn-BD")}</p></div>)}{!data.audit.length && <p className="text-sm text-base-content/60">এখনো কোনো পরিবর্তনের রেকর্ড নেই।</p>}</div></section>
    </>}
  </div></main>;
}
