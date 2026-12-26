"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Phone, MapPin, HeartPulse, Droplets, Hospital, Flame, Shield, Baby, CloudLightning, Pill, Clock3, ExternalLink, Search, AlertTriangle } from "lucide-react";

const hotlines = [
  {name:"জাতীয় জরুরি সেবা",number:"999",desc:"পুলিশ, ফায়ার সার্ভিস ও অ্যাম্বুলেন্স সহায়তা",icon:Shield,free:true},
  {name:"ফায়ার সার্ভিস",number:"102",desc:"আগুন ও উদ্ধার সংক্রান্ত জরুরি সহায়তা",icon:Flame,free:true},
  {name:"স্বাস্থ্য বাতায়ন",number:"16263",desc:"স্বাস্থ্য পরামর্শ ও হাসপাতাল/অ্যাম্বুলেন্স তথ্য",icon:HeartPulse,free:null},
  {name:"নারী ও শিশু সহায়তা",number:"109",desc:"নারী ও শিশু নির্যাতন প্রতিরোধে সহায়তা",icon:Shield,free:true},
  {name:"শিশু সহায়তা",number:"1098",desc:"শিশু সুরক্ষা ও জরুরি সহায়তা",icon:Baby,free:true},
  {name:"দুর্যোগের আগাম বার্তা",number:"1090",desc:"দুর্যোগ সংক্রান্ত তথ্য ও সতর্কবার্তা",icon:CloudLightning,free:true},
  {name:"সরকারি তথ্য ও সেবা",number:"333",desc:"সরকারি সেবা ও স্থানীয় প্রশাসন বিষয়ে তথ্য",icon:Phone,free:null},
];

const categories = [
  {title:"হাসপাতাল ও ক্লিনিক",desc:"সরকারি-বেসরকারি হাসপাতাল, ক্লিনিক ও জরুরি বিভাগ",icon:Hospital},
  {title:"থানা ও পুলিশ",desc:"জেলা, উপজেলা ও ইউনিয়নভিত্তিক থানা/পুলিশ যোগাযোগ",icon:Shield},
  {title:"অ্যাম্বুলেন্স",desc:"সরকারি ও বেসরকারি অ্যাম্বুলেন্স সেবা",icon:Phone},
  {title:"রক্তদাতা খুঁজুন",desc:"রক্তের গ্রুপ, জেলা ও উপজেলা অনুযায়ী দাতা",icon:Droplets},
  {title:"২৪ ঘণ্টার ফার্মেসি",desc:"রাতেও খোলা ফার্মেসি ও জরুরি ওষুধের দোকান",icon:Pill},
  {title:"স্বাস্থ্য পরামর্শ",desc:"সরকারি স্বাস্থ্যসেবা ও নির্ভরযোগ্য পরামর্শের নম্বর",icon:HeartPulse},
];

export default function EmergencyPage() {
  const [query,setQuery] = useState("");
  const filtered = useMemo(()=>hotlines.filter(x=>(x.name+" "+x.number+" "+x.desc).toLowerCase().includes(query.toLowerCase())),[query]);
  return <main className="min-h-screen bg-base-200 pb-10">
    <header className="bg-gradient-to-br from-rose-950 via-rose-900 to-red-700 px-4 py-7 text-white sm:px-7">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/80"><ArrowLeft size={16}/> মূল পেজে ফিরুন</Link>
        <div className="mt-5 flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><HeartPulse size={28}/></span><div><p className="text-xs font-bold tracking-wider text-rose-200">SEBABONDHU • FREE PUBLIC SERVICE</p><h1 className="text-2xl font-extrabold sm:text-3xl">জরুরি সহায়তা ও স্বাস্থ্যসেবা</h1></div></div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">জরুরি সময়ে প্রয়োজনীয় নম্বর, হাসপাতাল, থানা, অ্যাম্বুলেন্স, রক্তদাতা ও ২৪ ঘণ্টার ফার্মেসির তথ্য এক জায়গায়।</p>
        <a href="tel:999" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 font-extrabold text-rose-800 shadow"><Phone size={18}/> জরুরি প্রয়োজনে ৯৯৯ কল করুন</a>
      </div>
    </header>
    <div className="mx-auto max-w-5xl space-y-7 px-3 pt-6 sm:px-6">
      <section>
        <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold text-primary">জাতীয় হটলাইন</p><h2 className="mt-1 text-xl font-extrabold">গুরুত্বপূর্ণ সরকারি নম্বর</h2></div><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">বিনামূল্যে বিভাগ</span></div>
        <div className="relative mt-3"><Search className="absolute left-3 top-3.5 text-base-content/40" size={18}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="নাম বা নম্বর দিয়ে খুঁজুন" className="input input-bordered w-full bg-base-100 pl-10"/></div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {filtered.map(item=>{const Icon=item.icon;return <article key={item.number} className="flex items-center gap-3 rounded-2xl border border-base-300 bg-base-100 p-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-700"><Icon size={22}/></span>
            <div className="min-w-0 flex-1"><h3 className="font-extrabold">{item.name}</h3><p className="mt-0.5 text-xs leading-5 text-base-content/60">{item.desc}</p><p className="mt-1 text-lg font-extrabold tracking-wide">{item.number}</p></div>
            <a href={`tel:${item.number}`} aria-label={item.name+" এ কল করুন"} className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white"><Phone size={20}/></a>
          </article>})}
        </div>
        <p className="mt-3 text-xs leading-5 text-base-content/55">কলের খরচ/বিনামূল্যের শর্ত অপারেটর ও সরকারি নির্দেশনা অনুযায়ী পরিবর্তিত হতে পারে। কল করার আগে নম্বর ও সেবার অবস্থা যাচাই করুন।</p>
      </section>
      <section>
        <p className="text-xs font-bold text-primary">জেলা ও উপজেলা অনুযায়ী</p><h2 className="mt-1 text-xl font-extrabold">স্থানীয় জরুরি সেবা</h2>
        <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {categories.map(({title,desc,icon:Icon})=><article key={title} className="rounded-2xl border border-base-300 bg-base-100 p-4"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={21}/></span><h3 className="mt-3 font-extrabold">{title}</h3><p className="mt-1 text-xs leading-5 text-base-content/60">{desc}</p></article>)}
        </div>
        <div className="mt-3 flex gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950"><AlertTriangle className="mt-0.5 shrink-0" size={20}/><p className="text-xs leading-5">জেলা/উপজেলা/ইউনিয়নভিত্তিক হাসপাতাল, থানা, অ্যাম্বুলেন্স, রক্তদাতা ও ফার্মেসির তালিকা Admin যাচাই করে প্রকাশ করবেন। যাচাই শেষ না হওয়া পর্যন্ত কোনো স্থানীয় নম্বরকে যাচাইকৃত দেখানো হবে না।</p></div>
      </section>
      <section className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <h2 className="font-extrabold">তথ্য যাচাইয়ের নিয়ম</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-5 text-base-content/65"><li>যাচাইকৃত: Admin ফোন করে/সরকারি উৎসে মিলিয়ে নিশ্চিত করেছেন।</li><li>যাচাই হয়নি: তথ্য জমা হয়েছে, কিন্তু নিশ্চিত করা হয়নি।</li><li>সাময়িক বন্ধ: সেবা বা নম্বর বর্তমানে চালু নেই বলে নিশ্চিত তথ্য পাওয়া গেছে।</li><li>প্রতিটি তালিকায় শেষ যাচাইয়ের তারিখ ও উৎস দেখানো হবে।</li></ul>
      </section>
      <p className="text-center text-xs text-base-content/50">সেবাবন্ধু জরুরি তথ্য সহায়তা দেয়; এটি চিকিৎসক, হাসপাতাল বা জরুরি সেবার বিকল্প নয়।</p>
    </div>
  </main>;
}
