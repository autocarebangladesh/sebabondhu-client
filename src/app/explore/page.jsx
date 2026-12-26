"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Search, MapPin, Hospital, ShieldCheck, Bus, Store, Wrench, BriefcaseBusiness, GraduationCap, Landmark, House, CloudSun, Tractor, Phone, ExternalLink } from "lucide-react";
import locations from "@/data/bangladesh-locations.json";

const categories = [
  { title: "হাসপাতাল ও চিকিৎসা", desc: "হাসপাতাল, ক্লিনিক, ডাক্তার, ফার্মেসি", icon: Hospital, href: "/emergency" },
  { title: "থানা ও জরুরি সেবা", desc: "পুলিশ, ফায়ার সার্ভিস, অ্যাম্বুলেন্স, হটলাইন", icon: ShieldCheck, href: "/emergency" },
  { title: "যাতায়াত ও পরিবহন", desc: "বাস, রেল, লঞ্চ, স্ট্যান্ড ও স্থানীয় পরিবহন", icon: Bus, href: "/community" },
  { title: "দোকান ও বাজার", desc: "এলাকার দোকান, বাজার ও প্রয়োজনীয় পণ্য", icon: Store, href: "/shops" },
  { title: "মিস্ত্রি ও সেবা", desc: "ইলেকট্রিশিয়ান, প্লাম্বার, গ্যারেজ ও মেরামত", icon: Wrench, href: "/services/book" },
  { title: "চাকরি ও শ্রমিক", desc: "স্থানীয় চাকরি, দিনমজুর ও কৃষিশ্রমিক", icon: BriefcaseBusiness, href: "/labor-jobs" },
  { title: "স্কুল ও প্রশিক্ষণ", desc: "শিক্ষাপ্রতিষ্ঠান, কোচিং ও কারিগরি প্রশিক্ষণ", icon: GraduationCap, href: "/community" },
  { title: "সরকারি অফিস", desc: "ইউনিয়ন পরিষদ, উপজেলা ও সরকারি সেবা", icon: Landmark, href: "/community" },
  { title: "বাসা ও সম্পত্তি", desc: "বাসা ভাড়া, জমি ও দোকান ভাড়া", icon: House, href: "/community" },
  { title: "কৃষি ও স্থানীয় কাজ", desc: "কৃষি উপকরণ, কৃষিশ্রমিক ও মৌসুমি কাজ", icon: Tractor, href: "/labor-jobs" },
  { title: "আবহাওয়া ও দুর্যোগ", desc: "আবহাওয়া, বন্যা ও সতর্কবার্তা", icon: CloudSun, href: "/community" },
];

export default function ExploreBangladeshPage() {
  const [divisionId, setDivisionId] = useState("");
  const [districtId, setDistrictId] = useState("");
  const [upazilaId, setUpazilaId] = useState("");
  const [unionId, setUnionId] = useState("");
  const [area, setArea] = useState("");
  const [query, setQuery] = useState("");

  const districts = useMemo(() => locations.districts.filter(x => !divisionId || x.divisionId === divisionId), [divisionId]);
  const upazilas = useMemo(() => locations.upazilas.filter(x => !districtId || x.districtId === districtId), [districtId]);
  const unions = useMemo(() => locations.unions.filter(x => !upazilaId || x.upazilaId === upazilaId), [upazilaId]);
  const selected = [locations.divisions.find(x=>x.id===divisionId)?.bn, locations.districts.find(x=>x.id===districtId)?.bn, locations.upazilas.find(x=>x.id===upazilaId)?.bn, locations.unions.find(x=>x.id===unionId)?.bn, area.trim()].filter(Boolean).join(" › ");
  const visibleCategories = categories.filter(x => (x.title+" "+x.desc).toLowerCase().includes(query.toLowerCase()));

  function changeDivision(value) { setDivisionId(value); setDistrictId(""); setUpazilaId(""); setUnionId(""); }
  function changeDistrict(value) { setDistrictId(value); setUpazilaId(""); setUnionId(""); }
  function changeUpazila(value) { setUpazilaId(value); setUnionId(""); }

  return <main className="min-h-screen bg-base-200 pb-10">
    <header className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-700 px-4 py-7 text-white sm:px-7">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/80"><ArrowLeft size={16}/> মূল পেজে ফিরুন</Link>
        <div className="mt-5 flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><MapPin size={27}/></span><div><p className="text-xs font-bold tracking-wider text-emerald-200">SEBABONDHU • BANGLADESH DIRECTORY</p><h1 className="text-2xl font-extrabold sm:text-3xl">সারা বাংলাদেশ ঘুরে দেখুন</h1></div></div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/85">ঢাকা থেকে নেত্রকোনা বা দেশের যেকোনো জায়গায় যান—জেলা, উপজেলা, ইউনিয়ন ও নিজের এলাকার তথ্য এক জায়গা থেকে খুঁজুন।</p>
      </div>
    </header>
    <div className="mx-auto max-w-5xl space-y-5 px-3 pt-5 sm:px-6">
      <section className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm sm:p-5">
        <h2 className="font-extrabold">আপনি কোন এলাকার তথ্য দেখতে চান?</h2>
        <p className="mt-1 text-sm text-base-content/60">প্রথমে জেলা বাছুন। চাইলে উপজেলা, ইউনিয়ন ও গ্রাম/মহল্লাও বেছে নিতে পারবেন।</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="form-control"><span className="mb-1 text-sm font-semibold">বিভাগ</span><select className="select select-bordered w-full" value={divisionId} onChange={e=>changeDivision(e.target.value)}><option value="">সব বিভাগ</option>{locations.divisions.map(x=><option key={x.id} value={x.id}>{x.bn}</option>)}</select></label>
          <label className="form-control"><span className="mb-1 text-sm font-semibold">জেলা</span><select className="select select-bordered w-full" value={districtId} onChange={e=>changeDistrict(e.target.value)}><option value="">সব জেলা</option>{districts.map(x=><option key={x.id} value={x.id}>{x.bn}</option>)}</select></label>
          <label className="form-control"><span className="mb-1 text-sm font-semibold">উপজেলা</span><select className="select select-bordered w-full" value={upazilaId} onChange={e=>changeUpazila(e.target.value)} disabled={!districtId}><option value="">সব উপজেলা</option>{upazilas.map(x=><option key={x.id} value={x.id}>{x.bn}</option>)}</select></label>
          <label className="form-control"><span className="mb-1 text-sm font-semibold">ইউনিয়ন</span><select className="select select-bordered w-full" value={unionId} onChange={e=>setUnionId(e.target.value)} disabled={!upazilaId}><option value="">সব ইউনিয়ন</option>{unions.map(x=><option key={x.id} value={x.id}>{x.bn}</option>)}</select></label>
        </div>
        <label className="form-control mt-3"><span className="mb-1 text-sm font-semibold">গ্রাম / পাড়া / মহল্লা (ঐচ্ছিক)</span><input className="input input-bordered w-full" value={area} onChange={e=>setArea(e.target.value)} placeholder="যেমন: পূর্বধলা বাজার, মোক্তারপাড়া"/></label>
        {selected && <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-900"><MapPin size={16} className="mr-1 inline"/>{selected}</div>}
        <p className="mt-3 text-xs text-base-content/55">এখানে প্রাথমিক প্রশাসনিক তালিকা আছে। গ্রামের সঠিক নাম ও সীমানা সরকারি GIS Geocode থেকে মিলিয়ে নিতে হবে।</p>
      </section>
      <section className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-extrabold">কী খুঁজছেন?</h2><p className="mt-1 text-sm text-base-content/60">নিচের বিভাগ থেকে সরাসরি সেবায় যান।</p></div><label className="input input-bordered flex w-full items-center gap-2 sm:max-w-xs"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="সেবা খুঁজুন"/></label></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visibleCategories.map(({title,desc,icon:Icon,href})=><Link key={title} href={href} className="rounded-xl border border-base-300 p-3 transition hover:border-primary hover:bg-primary/5"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={21}/></span><h3 className="mt-2 font-bold">{title}</h3><p className="mt-1 text-xs leading-5 text-base-content/60">{desc}</p><span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-primary">দেখুন <ExternalLink size={13}/></span></Link>)}
        </div>
      </section>
      <section className="rounded-2xl border border-base-300 bg-base-100 p-4 text-sm leading-6"><strong>সরকারি মানচিত্র ও গ্রাম-তথ্য:</strong> <a className="link link-primary" href="https://gis.gov.bd/" target="_blank" rel="noreferrer">বাংলাদেশ GIS Geocode ও Village Name Verification</a> — সরকারি উৎসের তথ্য যাচাই করে সেবাবন্ধুতে যুক্ত করা হবে।</section>\n      <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"><strong>তথ্যের স্বচ্ছতা:</strong> এলাকার সব দোকান, হাসপাতাল, পরিবহন, অফিস বা গ্রামের রাস্তার তথ্য এখনো ডাটাবেসে পূর্ণভাবে যোগ হয়নি। যাচাইকৃত তথ্যই নির্দিষ্ট তালিকায় দেখানো হবে; তথ্য না থাকলে অ্যাপ সেটিকে আছে বলে বানিয়ে দেখাবে না। জরুরি প্রয়োজনে জাতীয় জরুরি নম্বর ৯৯৯ ব্যবহার করুন।</section>
    </div>
  </main>;
}
