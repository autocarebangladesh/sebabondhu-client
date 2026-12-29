import Link from "next/link";
import DataTransparencyNotice from "@/components/DataTransparencyNotice";
import {
  ArrowRight, Search, MapPin, HeartPulse, Store, Home, HardHat, Wrench,
  Users, Tractor, Truck, ShieldCheck, GraduationCap, BriefcaseBusiness,
  Building2, ClipboardList, Headset, Zap, Snowflake, CarFront, Paintbrush,
  HandCoins, UserPlus, Compass
} from "lucide-react";

const mainServices = [
  { href: "/emergency", icon: HeartPulse, title: "জরুরি সহায়তা", desc: "হাসপাতাল, থানা, ফায়ার সার্ভিস ও হটলাইন", color: "bg-rose-50 text-rose-700" },
  { href: "/places", icon: Compass, title: "এলাকার সব তথ্য", desc: "বাজার, প্রতিষ্ঠান, হাসপাতাল ও প্রয়োজনীয় জায়গা", color: "bg-cyan-50 text-cyan-700" },
  { href: "/shops", icon: Store, title: "দোকান ও ব্যবসা", desc: "নিজ এলাকার দোকান খুঁজুন বা যোগ করুন", color: "bg-amber-50 text-amber-700" },
  { href: "/housing", icon: Home, title: "বাসা ও জমি", desc: "বাসা, মেস, জমি ও দোকান ভাড়া", color: "bg-violet-50 text-violet-700" },
  { href: "/services/book", icon: Wrench, title: "মিস্ত্রি ও সার্ভিস", desc: "ইলেকট্রিক, প্লাম্বার, এসি ও মেরামত", color: "bg-violet-50 text-violet-700" },
  { href: "/community", icon: Building2, title: "শিক্ষা ও নাগরিক সেবা", desc: "শিক্ষা, সরকারি অফিস ও সামাজিক তথ্য", color: "bg-sky-50 text-sky-700" },
];

const serviceTypes = [
  { icon: Zap, title: "ইলেকট্রিক কাজ" },
  { icon: Wrench, title: "প্লাম্বার ও মেরামত" },
  { icon: Snowflake, title: "এসি ও ফ্রিজ" },
  { icon: CarFront, title: "গাড়ি ও বাইক" },
  { icon: Tractor, title: "কৃষিকাজ" },
  { icon: Truck, title: "পরিবহন ও পিকআপ" },
  { icon: Paintbrush, title: "রং ও নির্মাণ" },
  { icon: Home, title: "ঘর ও পরিষ্কার" },
];

const moreLinks = [
  { href: "/explore", label: "৬৪ জেলার তথ্য", icon: MapPin },
  { href: "/labor-jobs", label: "শ্রমিকের কাজ খুঁজুন", icon: HardHat },
  { href: "/labor-jobs/new", label: "কাজের বিজ্ঞপ্তি দিন", icon: ClipboardList },
  { href: "/workers/register", label: "শ্রমিক নিবন্ধন (ফ্রি)", icon: UserPlus },
  { href: "/company-workers/request", label: "কর্মী সার্ভিস চান", icon: Users },
  { href: "/services/track", label: "বুকিংয়ের অবস্থা", icon: ClipboardList },
  { href: "/labor-jobs/track", label: "কাজের অবস্থা", icon: BriefcaseBusiness },
  { href: "/events", label: "স্থানীয় অনুষ্ঠান", icon: GraduationCap },
  { href: "/complaints/new", label: "অভিযোগ জানান", icon: ShieldCheck },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-base-200 pb-8">
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-violet-950 to-purple-800 px-4 pb-12 pt-8 text-white sm:px-7 sm:pb-16 sm:pt-12">
        <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full border-[36px] border-white/5" />
        <div className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-purple-400/10 blur-3xl" />
        <div className="relative mx-auto max-w-5xl">
          <div className="flex items-center justify-between gap-3">
            <div><p className="text-[11px] font-extrabold tracking-[.22em] text-purple-200">BANGLADESH • LOCAL SERVICES</p><h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl">সেবাবন্ধু</h1></div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold backdrop-blur"><MapPin size={14} className="mr-1 inline"/> ৬৪ জেলা</span>
          </div>
          <div className="mt-8 max-w-2xl">
            <h2 className="text-3xl font-black leading-tight sm:text-5xl">আপনার এলাকার<br/><span className="text-purple-200">সব প্রয়োজন, এক জায়গায়।</span></h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/75 sm:text-base">দোকান, জরুরি সেবা, কাজ, শ্রমিক, বাসা ভাড়া বা মিস্ত্রি—সহজে খুঁজুন। দরকার হলে এলাকার প্রতিনিধি সাহায্য করবেন।</p>
            <form action="/places" method="get" className="mt-6 flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row">
              <label className="flex min-h-14 flex-1 items-center gap-3 px-3 text-slate-700"><Search size={21} className="shrink-0 text-violet-700"/><input name="q" type="search" aria-label="এলাকা, প্রতিষ্ঠান বা সেবা খুঁজুন" placeholder="কী খুঁজছেন? যেমন: ফার্মেসি, বাসা ভাড়া, শ্রমিক..." className="w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500"/></label>
              <button type="submit" className="min-h-12 rounded-xl bg-violet-700 px-7 font-extrabold text-white hover:bg-violet-800">খুঁজুন <ArrowRight size={16} className="ml-1 inline"/></button>
            </form>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-white/75"><span><ShieldCheck size={14} className="mr-1 inline text-purple-200"/> OTP ছাড়াই সহজ ব্যবহার</span><span><Users size={14} className="mr-1 inline text-purple-200"/> প্রতিনিধি সহায়তা</span><span><MapPin size={14} className="mr-1 inline text-purple-200"/> এলাকা অনুযায়ী খোঁজ</span></div>
          </div>
        </div>
      </section>

      <section className="relative mx-auto -mt-5 max-w-5xl px-3 sm:px-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {mainServices.map(({href,icon:Icon,title,desc,color}) => (
            <Link key={href} href={href} className="group flex min-h-36 flex-col rounded-2xl border border-base-300/80 bg-base-100 p-4 shadow-md transition hover:-translate-y-1 hover:shadow-lg sm:min-h-40 sm:p-5">
              <span className={`flex size-11 items-center justify-center rounded-2xl ${color}`}><Icon size={23}/></span>
              <span className="mt-3 text-[15px] font-extrabold leading-snug">{title}</span>
              <span className="mt-1 text-xs leading-5 text-base-content/60">{desc}</span>
              <span className="mt-auto flex items-center gap-1 pt-3 text-xs font-bold text-primary">দেখুন <ArrowRight size={14}/></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-9 sm:px-6">
        <div><p className="text-xs font-extrabold tracking-widest text-primary">সার্ভিস খুঁজুন</p><h2 className="mt-1 text-xl font-black sm:text-2xl">কী ধরনের সাহায্য দরকার?</h2><p className="mt-1 text-sm text-base-content/60">একটি বিভাগ বেছে নিয়ে সেবা খুঁজুন বা বুকিং দিন।</p></div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {serviceTypes.map(({icon:Icon,title}) => <Link href="/services/book" key={title} className="flex min-h-16 items-center gap-3 rounded-xl border border-base-300 bg-base-100 p-3 text-sm font-bold transition hover:border-primary/40 hover:bg-primary/5"><span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={19}/></span><span>{title}</span></Link>)}
        </div>
      </section>

      <section className="mx-auto grid max-w-5xl gap-3 px-3 pb-8 sm:grid-cols-2 sm:px-6">
        <div className="rounded-2xl bg-gradient-to-br from-violet-950 to-purple-800 p-5 text-white sm:p-6">
          <div className="flex items-center gap-2 text-purple-200"><HardHat size={21}/><span className="text-xs font-extrabold">শ্রমিক ও কর্মপ্রার্থী</span></div>
          <h2 className="mt-3 text-xl font-black">কাজ খুঁজছেন?</h2>
          <p className="mt-2 text-sm leading-6 text-white/75">দিনমজুর, কৃষিশ্রমিক ও নির্মাণশ্রমিক হিসেবে বিনামূল্যে নাম লিখুন। পড়তে বা লিখতে অসুবিধা হলে প্রতিনিধি সাহায্য করবেন।</p>
          <Link href="/workers/register" className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-white px-4 text-sm font-extrabold text-violet-900">ফ্রি নিবন্ধন করুন <ArrowRight size={15} className="ml-2"/></Link>
        </div>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5 sm:p-6">
          <div className="flex items-center gap-2 text-primary"><Headset size={21}/><span className="text-xs font-extrabold">সহজ সহায়তা</span></div>
          <h2 className="mt-3 text-xl font-black">নিজে করতে সমস্যা হচ্ছে?</h2>
          <p className="mt-2 text-sm leading-6 text-base-content/65">এলাকার প্রতিনিধি আপনাকে তথ্য খুঁজতে, শ্রমিক নিবন্ধন করতে বা কাজের বিজ্ঞপ্তি দিতে সাহায্য করতে পারবেন।</p>
          <div className="mt-4 flex items-center gap-2 text-xs font-bold text-primary"><ShieldCheck size={16}/> যাচাই ও নিরাপত্তাকে গুরুত্ব দেওয়া হয়</div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 pb-8 sm:px-6">
        <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-extrabold tracking-widest text-primary">আরও সুবিধা</p><h2 className="mt-1 text-xl font-black">সেবাবন্ধুর অন্যান্য বিভাগ</h2></div><Link href="/explore" className="text-xs font-bold text-primary">সব এলাকা <ArrowRight size={14} className="inline"/></Link></div>
        <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {moreLinks.map(({href,label,icon:Icon}) => <Link key={href} href={href} className="flex min-h-12 items-center justify-between rounded-xl border border-base-300 bg-base-100 px-4 py-3 text-sm font-bold transition hover:border-primary/40 hover:bg-primary/5"><span className="flex items-center gap-3"><Icon size={18} className="text-primary"/>{label}</span><ArrowRight size={15} className="text-base-content/40"/></Link>)}
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 pb-4"><DataTransparencyNotice/></div>
      <footer className="mx-auto max-w-5xl px-4 pb-4 text-center text-xs text-base-content/50">সেবাবন্ধু • আপনার এলাকার প্রয়োজনীয় সেবা, এক জায়গায়। <span className="mx-2">·</span><Link href="/admin/login" className="font-semibold text-primary">Admin Login</Link></footer>
    </main>
  );
}
