"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";

const settingGroups = [
  { key: "site_branding", title: "লোগো ও পরিচিতি", hint: "সেবাবন্ধুর নাম ও পরিচিতি", initial: { site_name: "সেবাবন্ধু", tagline: "আপনার এলাকার প্রয়োজনীয় সেবা", logo_url: "", primary_color: "#6D28D9" }, fields: [["site_name","ওয়েবসাইটের নাম","text"],["tagline","স্লোগান","text"],["logo_url","লোগোর ছবি URL","url"],["primary_color","প্রধান রঙের কোড","text"]] },
  { key: "homepage_content", title: "হোমপেজের লেখা", hint: "প্রথম পাতায় মানুষ যে লেখা দেখবে", initial: { hero_title: "আপনার কী প্রয়োজন?", hero_subtitle: "একটি বাটন চাপুন, শুরু করুন।", hero_description: "সহজ বাংলায় নিজের এলাকার কাজ, শ্রমিক ও প্রয়োজনীয় সেবা খুঁজুন।" }, fields: [["hero_title","বড় শিরোনাম","text"],["hero_subtitle","ছোট শিরোনাম","text"],["hero_description","বিস্তারিত লেখা","textarea"]] },
  { key: "contact_info", title: "যোগাযোগ", hint: "সহায়তা পাওয়ার যোগাযোগের তথ্য", initial: { support_phone: "", whatsapp_number: "", support_email: "", office_address: "" }, fields: [["support_phone","সহায়তা ফোন","tel"],["whatsapp_number","WhatsApp নম্বর","tel"],["support_email","ইমেইল","email"],["office_address","অফিসের ঠিকানা","textarea"]] },
  { key: "public_notices", title: "নোটিশ ও ঘোষণা", hint: "হোমপেজে ঘোষণা দেখাতে ব্যবহার করুন", initial: { announcement: "", notice_active: false, emergency_notice: "" }, fields: [["notice_active","নোটিশ দেখান","boolean"],["announcement","সাধারণ ঘোষণা","textarea"],["emergency_notice","জরুরি ঘোষণা","textarea"]] },
  { key: "platform_features", title: "ফিচার চালু বা বন্ধ", hint: "সাধারণ মানুষের জন্য কোন অংশ দেখা যাবে", initial: { show_emergency: true, show_services: true, show_shops: true, show_labor: true, maintenance_mode: false }, fields: [["show_emergency","জরুরি সহায়তা দেখান","boolean"],["show_services","সেবা খোঁজার অংশ দেখান","boolean"],["show_shops","দোকানের অংশ দেখান","boolean"],["show_labor","কাজ ও শ্রমিকের অংশ দেখান","boolean"],["maintenance_mode","রক্ষণাবেক্ষণ মোড","boolean"]] },
  { key: "labor_settings", title: "শ্রমিক ও কাজের নিয়ম", hint: "শ্রমিক ও কাজের পোস্টের সাধারণ নিয়ন্ত্রণ", initial: { worker_registration_open: true, job_posting_open: true, representative_verification_required: true }, fields: [["worker_registration_open","শ্রমিক নিবন্ধন চালু","boolean"],["job_posting_open","নতুন কাজ পোস্ট চালু","boolean"],["representative_verification_required","প্রতিনিধির মাধ্যমে যাচাই প্রয়োজন","boolean"]] },
  { key: "booking_settings", title: "বুকিংয়ের নিয়ম", hint: "সেবা বুকিংয়ের সাধারণ নিয়ন্ত্রণ", initial: { booking_open: true, guest_booking_allowed: true }, fields: [["booking_open","নতুন বুকিং চালু","boolean"],["guest_booking_allowed","লগইন ছাড়া বুকিং অনুমোদন","boolean"]] },
  { key: "representative_settings", title: "প্রতিনিধি ব্যবস্থাপনা", hint: "মাসিক কমিশন ও আয়ের লক্ষ্য", initial: { payout_cycle: "monthly", payout_after_verification: true, target_monthly_income_bdt: 25000 }, fields: [["payout_cycle","কমিশন পরিশোধের সময়","select", [["monthly","মাসে একবার"],["weekly","সপ্তাহে একবার"]]],["payout_after_verification","যাচাইয়ের পর কমিশন দিন","boolean"],["target_monthly_income_bdt","মাসিক আয়ের লক্ষ্য (টাকা)","number"]] }
];
const emptyData = { settings: [], audit: [], categories: [], types: [], commissions: [], representativeRules: [], districts: [] };
function authHeaders(extra = {}) { const session = JSON.parse(localStorage.getItem("sebabondhu-auth") || "null"); return { ...extra, ...(session?.access_token ? { Authorization: "Bearer " + session.access_token } : {}) }; }
export default function AdminSettingsPage() {
  const [data, setData] = useState(emptyData);
  const [drafts, setDrafts] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [newCategory, setNewCategory] = useState("");
  const [newType, setNewType] = useState("");
  const [newTypeCategory, setNewTypeCategory] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/admin/control-center", { cache: "no-store", headers: authHeaders() });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "তথ্য আনা যায়নি।");
      setData(result);
      const next = {};
      for (const group of settingGroups) {
        const saved = result.settings.find(x => x.setting_key === group.key)?.setting_value || group.initial || {};
        next[group.key] = { ...group.initial, ...saved };
      }
      setDrafts(next);
    } catch (e) { setError(e.message); } finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  async function send(payload, key) {
    setSaving(key); setMessage(""); setError("");
    try {
      const response = await fetch("/api/admin/control-center", { method: "PATCH", headers: authHeaders({ "Content-Type": "application/json" }), body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "সংরক্ষণ করা যায়নি।");
      setMessage(result.message || "সংরক্ষণ হয়েছে।"); await load();
    } catch (e) { setError(e.message); } finally { setSaving(""); }
  }
  function saveSetting(key) {
    const value = drafts[key] || {};
    if (key === "representative_settings" && (!Number.isFinite(Number(value.target_monthly_income_bdt)) || Number(value.target_monthly_income_bdt) < 0)) { setError("মাসিক আয়ের লক্ষ্য সঠিকভাবে লিখুন।"); return; }
    return send({ action: "save_setting", key, value }, key);
  }
  function saveLabel(action, item) { return send({ action, id: item.id, is_active: item.is_active, name_bn: item.name_bn, sort_order: item.sort_order, icon_key: item.icon_key, description: item.description }, "label" + item.id); }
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
      <section className="mt-7"><h2 className="text-xl font-bold">প্ল্যাটফর্মের সেটিংস</h2><p className="mt-1 text-sm text-base-content/60">লেখা পরিবর্তন করুন বা চালু/বন্ধ বাটন ব্যবহার করুন।</p><div className="mt-3 grid gap-3 lg:grid-cols-2">
        {settingGroups.map(group => <article key={group.key} className="rounded-2xl border border-base-300 bg-base-100 p-4"><h3 className="font-bold">{group.title}</h3><p className="mt-1 text-xs text-base-content/60">{group.hint}</p><div className="mt-3 grid gap-3 sm:grid-cols-2">{group.fields.map(([field,label,type,options]) => <label key={field} className={type === "textarea" ? "form-control sm:col-span-2" : type === "boolean" ? "flex min-h-11 items-center gap-3 rounded-xl bg-base-200 px-3 py-2" : "form-control"}>{type === "boolean" ? <><input type="checkbox" className="toggle toggle-primary" checked={Boolean(drafts[group.key]?.[field])} onChange={e => setDrafts(old => ({ ...old, [group.key]: { ...old[group.key], [field]: e.target.checked } }))} /><span className="text-sm font-medium">{label}</span></> : <><span className="label-text mb-1 font-medium">{label}</span>{type === "textarea" ? <textarea className="textarea textarea-bordered w-full" rows={3} value={drafts[group.key]?.[field] ?? ""} onChange={e => setDrafts(old => ({ ...old, [group.key]: { ...old[group.key], [field]: e.target.value } }))} /> : type === "select" ? <select className="select select-bordered w-full" value={drafts[group.key]?.[field] ?? ""} onChange={e => setDrafts(old => ({ ...old, [group.key]: { ...old[group.key], [field]: e.target.value } }))}>{options.map(([value,text]) => <option key={value} value={value}>{text}</option>)}</select> : <input className="input input-bordered w-full" type={type} value={drafts[group.key]?.[field] ?? ""} onChange={e => setDrafts(old => ({ ...old, [group.key]: { ...old[group.key], [field]: type === "number" ? Number(e.target.value) : e.target.value } }))} />}</>}</label>)}</div><button className="btn btn-primary btn-sm mt-3" disabled={!!saving} onClick={() => saveSetting(group.key)}>{saving === group.key ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}</button></article>)}
      </div></section>
      <section className="mt-8"><h2 className="text-xl font-bold">সেবা বিভাগ ও সেবার ধরন</h2><div className="mt-3 grid gap-3 rounded-2xl bg-base-100 p-4 sm:grid-cols-2"><form className="flex gap-2" onSubmit={e => { e.preventDefault(); if (newCategory.trim()) send({ action: "create_category", name_bn: newCategory }, "new-category").then(() => setNewCategory("")); }}><input className="input input-bordered input-sm min-w-0 flex-1" placeholder="নতুন বিভাগের বাংলা নাম" value={newCategory} onChange={e => setNewCategory(e.target.value)} /><button className="btn btn-primary btn-sm" disabled={!!saving}>যোগ করুন</button></form><form className="flex flex-wrap gap-2" onSubmit={e => { e.preventDefault(); if (newType.trim() && newTypeCategory) send({ action: "create_service_type", name_bn: newType, category_id: newTypeCategory }, "new-type").then(() => setNewType("")); }}><select className="select select-bordered select-sm max-w-40" value={newTypeCategory} onChange={e => setNewTypeCategory(e.target.value)}><option value="">বিভাগ বাছুন</option>{data.categories.map(c => <option key={c.id} value={c.id}>{c.name_bn}</option>)}</select><input className="input input-bordered input-sm min-w-0 flex-1" placeholder="নতুন সেবার নাম" value={newType} onChange={e => setNewType(e.target.value)} /><button className="btn btn-primary btn-sm" disabled={!!saving}>যোগ করুন</button></form></div><div className="mt-3 grid gap-3 lg:grid-cols-2">{data.categories.map(item => <article key={item.id} className="rounded-2xl bg-base-100 p-4"><div className="flex items-center justify-between gap-3"><div className="min-w-0 flex-1"><input className="input input-bordered input-sm w-full max-w-64 font-bold" value={item.name_bn} onChange={e => setData(old => ({ ...old, categories: old.categories.map(x => x.id === item.id ? { ...x, name_bn: e.target.value } : x) }))} /><p className="text-xs text-base-content/60">{item.name_en || "বাংলা বিভাগ"}</p><button className="btn btn-ghost btn-xs mt-1" disabled={!!saving} onClick={() => saveLabel("category", item)}>নাম সংরক্ষণ</button></div><button className="btn btn-sm btn-outline" disabled={!!saving} onClick={() => toggle("category", item)}>{item.is_active ? "বন্ধ করুন" : "চালু করুন"}</button></div><div className="mt-2 flex flex-col gap-2">{data.types.filter(t => t.category_id === item.id).map(t => <div key={t.id} className="flex items-center gap-2"><input className="input input-bordered input-xs min-w-0 flex-1" value={t.name_bn} onChange={e => setData(old => ({ ...old, types: old.types.map(x => x.id === t.id ? { ...x, name_bn: e.target.value } : x) }))} /><button className="btn btn-ghost btn-xs" disabled={!!saving} onClick={() => saveLabel("service_type", t)}>নাম</button><button className="btn btn-outline btn-xs" disabled={!!saving} onClick={() => toggle("service_type", t)}>{t.is_active ? "বন্ধ" : "চালু"}</button></div>)}</div></article>)}</div></section>
      <section className="mt-8"><h2 className="text-xl font-bold">কমিশন নিয়ন্ত্রণ</h2><div className="mt-3 grid gap-3 sm:grid-cols-2">{data.commissions.map(item => <article key={item.id} className="rounded-2xl bg-base-100 p-4"><b>{item.service_group}</b><p className="text-sm text-base-content/60">বর্তমান কমিশন: {item.commission_percent}%</p><div className="mt-2 flex items-center gap-2"><input aria-label="কমিশন শতাংশ" className="input input-bordered input-sm w-24" type="number" min="0" max="100" step="0.1" value={item.commission_percent} onChange={e => setData(old => ({ ...old, commissions: old.commissions.map(x => x.id === item.id ? { ...x, commission_percent: e.target.value } : x) }))}/><button className="btn btn-primary btn-sm" disabled={!!saving} onClick={() => send({ action: "commission_rule", id: item.id, is_active: item.is_active, commission_percent: item.commission_percent }, "commission" + item.id)}>সংরক্ষণ</button></div></article>)}
      {data.representativeRules.map(item => <article key={item.id} className="rounded-2xl bg-base-100 p-4"><b>{item.activity_name_bn}</b><p className="text-sm text-base-content/60">প্রতিনিধির কমিশন (৳)</p><div className="mt-2 flex items-center gap-2"><input aria-label="প্রতিনিধি কমিশন টাকা" className="input input-bordered input-sm w-28" type="number" min="0" value={item.commission_amount} onChange={e => setData(old => ({ ...old, representativeRules: old.representativeRules.map(x => x.id === item.id ? { ...x, commission_amount: e.target.value } : x) }))}/><button className="btn btn-primary btn-sm" disabled={!!saving} onClick={() => send({ action: "representative_rule", id: item.id, is_active: item.is_active, commission_amount: item.commission_amount }, "rep" + item.id)}>সংরক্ষণ</button></div></article>)}</div></section>
      <section className="mt-8"><h2 className="text-xl font-bold">জেলা চালু বা বন্ধ</h2><p className="mt-1 text-sm text-base-content/60">জেলা বন্ধ করলে নতুন সেবা/তালিকায় প্রভাব পড়তে পারে। সতর্কতার সঙ্গে পরিবর্তন করুন।</p><div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">{data.districts.map(item => <button key={item.id} className={"rounded-xl border p-3 text-left text-sm " + (item.is_active ? "border-base-300 bg-base-100" : "border-amber-300 bg-amber-50 text-amber-900")} disabled={!!saving} onClick={() => { if (window.confirm(item.is_active ? item.district_name + " জেলা বন্ধ করবেন?" : item.district_name + " জেলা চালু করবেন?")) toggle("district", item); }}>{item.district_name}<span className="mt-1 block text-xs">{item.is_active ? "চালু" : "বন্ধ"}</span></button>)}</div></section>
      <section className="mt-8 rounded-2xl bg-base-100 p-4"><h2 className="text-xl font-bold">সাম্প্রতিক Admin পরিবর্তন</h2><div className="mt-3 space-y-2">{data.audit.slice(0,20).map((entry,i) => <div key={i} className="flex flex-wrap items-center justify-between gap-2 border-b border-base-200 pb-2 text-sm"><div><b>{entry.action}</b> · {entry.target}<p className="text-xs text-base-content/55">{entry.actor} · {new Date(entry.at).toLocaleString("bn-BD")}</p></div>{entry.action === "save_setting" && entry.before && <button className="btn btn-outline btn-xs" disabled={!!saving} onClick={() => { if (window.confirm("এই সেটিংসের আগের মান ফিরিয়ে আনবেন?")) send({ action: "restore_setting", key: entry.target, value: entry.before }, "restore" + i); }}>আগের মান ফিরিয়ে আনুন</button>}</div>)}{!data.audit.length && <p className="text-sm text-base-content/60">এখনো কোনো পরিবর্তনের রেকর্ড নেই।</p>}</div></section>
    </>}
  </div></main>;
}
