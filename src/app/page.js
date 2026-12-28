import Link from "next/link";
import DataTransparencyNotice from "@/components/DataTransparencyNotice";
import { ArrowRight, Users, MapPin, Sprout, HardHat, Wrench, Truck, ShieldCheck, Headset, HandCoins, ClipboardList, Home, Zap, Snowflake, CarFront, Paintbrush, Tractor, Store, HeartPulse, Search } from "lucide-react";

const actions = [
  { href: "/emergency", icon: HeartPulse, title: "জরুরি সহায়তা", desc: "হাসপাতাল, থানা, রক্তদাতা ও হটলাইন", tone: "bg-rose-50 text-rose-700" },
  { href: "/explore", icon: MapPin, title: "সারা বাংলাদেশ ঘুরে দেখুন", desc: "বিভাগ, জেলা, উপজেলা, ইউনিয়ন ও এলাকার তথ্য", tone: "bg-teal-50 text-teal-700" },
  { href: "/community", icon: Users, title: "শিক্ষা ও নাগরিক সেবা", desc: "চাকরি, সরকারি অফিস, শিক্ষা ও নিরাপত্তা", tone: "bg-sky-50 text-sky-700" },
  { href: "/housing", icon: Home, title: "বাসা, জমি ও ভাড়া", desc: "বাসা, মেস, জমি, দোকান ও অফিস ভাড়া", tone: "bg-orange-50 text-orange-700" },
  { href: "/events", icon: ClipboardList, title: "স্থানীয় অনুষ্ঠান", desc: "এলাকার অনুষ্ঠান ও কমিউনিটি আয়োজন", tone: "bg-fuchsia-50 text-fuchsia-700" },
  { href: "/services/book", icon: Wrench, title: "সেবা বুকিং", desc: "মিস্ত্রি, ইলেকট্রিশিয়ান, প্লাম্বার", tone: "bg-emerald-50 text-emerald-700" },
  { href: "/shops", icon: Store, title: "এলাকার দোকান", desc: "নিজ জেলার দোকান খুঁজুন বা যোগ করুন", tone: "bg-lime-50 text-lime-700" },
  { href: "/places", icon: MapPin, title: "দেশের জায়গা ও সেবা", desc: "হাসপাতাল, বাজার, স্কুল, পরিবহন ও স্থানীয় তথ্য", tone: "bg-cyan-50 text-cyan-700" },
  { href: "/company-workers/request", icon: Truck, title: "নিজস্ব কর্মী সার্ভিস", desc: "কর্মী চান? অফিসার দর ঠিক করবেন", tone: "bg-indigo-50 text-indigo-700" },
  { href: "/services/track", icon: ClipboardList, title: "বুকিং ট্র্যাক", desc: "আপনার বুকিংয়ের অবস্থা", tone: "bg-sky-50 text-sky-700" },
  { href: "/labor-jobs", icon: HardHat, title: "শ্রমিকের কাজ", desc: "নিজ এলাকার কাজ খুঁজুন", tone: "bg-amber-50 text-amber-700" },
  { href: "/labor-jobs/new", icon: HandCoins, title: "কাজ পোস্ট করুন", desc: "শ্রমিক প্রয়োজন হলে জানান", tone: "bg-violet-50 text-violet-700" },
  { href: "/workers/register", icon: Users, title: "শ্রমিক নিবন্ধন", desc: "কাজ পেতে বিনামূল্যে নাম লিখুন", tone: "bg-orange-50 text-orange-700" },
  { href: "/labor-jobs/track", icon: MapPin, title: "কাজের অবস্থা", desc: "কাজের আইডি দিয়ে দেখুন", tone: "bg-cyan-50 text-cyan-700" },
  { href: "/complaints/new", icon: ShieldCheck, title: "অভিযোগ জানান", desc: "বুকিংয়ের সমস্যা জানিয়ে দিন", tone: "bg-rose-50 text-rose-700" },
];

const categories = [
  { icon: Zap, title: "ইলেকট্রিক কাজ" },
  { icon: Wrench, title: "প্লাম্বার ও মেরামত" },
  { icon: Snowflake, title: "এসি ও ফ্রিজ" },
  { icon: CarFront, title: "গাড়ি ও বাইক" },
  { icon: Tractor, title: "কৃষিকাজ" },
  { icon: Truck, title: "পিকআপ ও পরিবহন" },
  { icon: Paintbrush, title: "রং ও নির্মাণ" },
  { icon: Home, title: "ঘর ও পরিষ্কার" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-base-200 pb-5">
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-700 px-4 pb-7 pt-7 text-white sm:px-7 sm:pb-10 sm:pt-10">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-xs font-bold tracking-[.18em] text-emerald-200">SEBABONDHU</p><h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">সেবাবন্ধু</h1></div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold"><MapPin size={14} className="mr-1 inline"/> ৬৪ জেলার সেবা</span>
          </div>
          <h2 className="mt-7 text-2xl font-extrabold leading-snug sm:text-4xl">আপনার প্রয়োজন,<br/><span className="text-emerald-200">আপনার জেলায়।</span></h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/80 sm:text-base">বাড়ির কাজ, মেরামত, কৃষিকাজ বা শ্রমিক—সহজে প্রয়োজন জানান। অনলাইনে না পারলে প্রতিনিধি সাহায্য করবেন।</p>
          <form action="/places" method="get" className="mt-5 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-lg sm:flex-row">
            <label className="flex min-h-12 flex-1 items-center gap-3 px-3 text-slate-700"><Search size={20} className="shrink-0 text-emerald-700"/><input name="q" type="search" aria-label="এলাকা, প্রতিষ্ঠান বা সেবা খুঁজুন" placeholder="এলাকা, দোকান, বাসা ভাড়া, শ্রমিকের কাজ বা সেবা লিখুন..." className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500" /></label>
            <button type="submit" className="min-h-12 rounded-xl bg-emerald-700 px-6 font-bold text-white transition hover:bg-emerald-800">খুঁজুন <ArrowRight size={16} className="ml-1 inline"/></button>
          </form>
          <p className="mt-2 text-xs text-white/70">নিজের এলাকার নাম বা প্রয়োজনীয় প্রতিষ্ঠানের নাম লিখে খুঁজুন।</p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-white/90"><span className="rounded-full bg-white/10 px-3 py-2">নাম ও মোবাইল নম্বরই যথেষ্ট</span><span className="rounded-full bg-white/10 px-3 py-2">OTP প্রয়োজন নেই</span><span className="rounded-full bg-white/10 px-3 py-2">শ্রমিক নিবন্ধন ফ্রি</span></div>
        </div>
      </section>

      <section className="mx-auto -mt-2 max-w-5xl px-3 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {actions.map(({href,icon:Icon,title,desc,tone})=><Link key={href} href={href} className="group flex min-h-36 flex-col rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-40 sm:p-5"><span className={`flex size-11 items-center justify-center rounded-xl ${tone}`}><Icon size={24}/></span><span className="mt-3 text-base font-extrabold leading-snug">{title}</span><span className="mt-1 text-xs leading-5 text-base-content/60">{desc}</span><span className="mt-auto flex items-center gap-1 pt-2 text-xs font-bold text-primary">এখানে যান <ArrowRight size={14}/></span></Link>)}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold tracking-wider text-primary">সেবার বিভাগ</p><h2 className="mt-1 text-xl font-extrabold sm:text-2xl">কী ধরনের সাহায্য দরকার?</h2></div><Link href="/services/book" className="whitespace-nowrap text-xs font-bold text-primary">সব সেবা <ArrowRight size={14} className="inline"/></Link></div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">{categories.map(({icon:Icon,title})=><Link href="/services/book" key={title} className="flex items-center gap-3 rounded-xl border border-base-300 bg-base-100 p-3 text-sm font-semibold"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19}/></span>{title}</Link>)}</div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-3 px-3 pb-8 sm:grid-cols-2 sm:px-6">
        <div className="rounded-2xl bg-emerald-950 p-5 text-white sm:p-6"><div className="flex items-center gap-2 text-emerald-200"><Users size={22}/><span className="text-xs font-bold">শ্রমিক ভাইদের জন্য</span></div><h2 className="mt-3 text-xl font-extrabold">কাজ খুঁজছেন?</h2><p className="mt-2 text-sm leading-6 text-white/75">দিনমজুর, কৃষিশ্রমিক ও নির্মাণশ্রমিক হিসেবে ফ্রিতে নিবন্ধন করুন। পড়তে বা লিখতে অসুবিধা হলে প্রতিনিধি সাহায্য করবেন।</p><Link href="/workers/register" className="btn btn-warning btn-sm mt-4 rounded-xl text-emerald-950">নিবন্ধন করুন</Link></div>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6"><div className="flex items-center gap-2 text-primary"><Headset size={22}/><span className="text-xs font-bold">সহজ সহায়তা</span></div><h2 className="mt-3 text-xl font-extrabold">অনলাইনে করতে পারছেন না?</h2><p className="mt-2 text-sm leading-6 text-base-content/65">এলাকার প্রতিনিধির মাধ্যমে ফোন বা সরাসরি কাজের তথ্য দেওয়া এবং শ্রমিক নিবন্ধন করা যাবে।</p><div className="mt-4 flex items-center gap-2 text-xs font-semibold text-primary"><ShieldCheck size={17}/> যাচাই শেষে কাজের ব্যবস্থা</div></div>
      </section>
      <div className="mx-auto max-w-5xl px-4 pb-4"><DataTransparencyNotice /></div>
      <footer className="mx-auto max-w-5xl px-4 pb-4 text-center text-xs text-base-content/50">সেবাবন্ধু • আপনার প্রয়োজন, আপনার জেলায়।<span className="mx-2">·</span><Link href="/complaints/new" className="link link-primary">অভিযোগ জানান</Link><span className="mx-2">·</span><Link href="/admin/login" className="link link-primary font-semibold">Admin Login</Link></footer>
    </main>
  );
}