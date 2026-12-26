import Link from "next/link";
import { ArrowRight, Users, MapPin, Sprout, HardHat, Wrench, Truck, ShieldCheck, Headset, HandCoins, Search, ClipboardList } from "lucide-react";

const services = [
  { icon: Wrench, title: "বাড়ি ও যন্ত্রপাতি মেরামত", detail: "ইলেকট্রিশিয়ান, প্লাম্বার, এসি ও ফ্রিজ মেরামত" },
  { icon: Sprout, title: "কৃষিকাজ", detail: "ধান কাটা, জমি প্রস্তুত ও কৃষিশ্রমিক" },
  { icon: HardHat, title: "নির্মাণ ও দিনমজুর", detail: "রাজমিস্ত্রি, নির্মাণশ্রমিক ও সাধারণ শ্রমিক" },
  { icon: Truck, title: "পরিবহন ও স্থানান্তর", detail: "পিকআপ, ট্রাক ও মালামাল বহন" },
];

const steps = [
  ["১", "প্রয়োজন জানান", "কী কাজ, কোথায় এবং কখন দরকার—সহজভাবে লিখুন।"],
  ["২", "প্রতিনিধির সহায়তা", "প্রতিনিধি তথ্য যাচাই করে উপযুক্ত কর্মীর সঙ্গে যোগাযোগ করাবেন।"],
  ["৩", "কাজ সম্পন্ন করুন", "কাজ শেষে অবস্থা নিশ্চিত করুন। শ্রমিকের নিবন্ধন সম্পূর্ণ ফ্রি।"],
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-base-100">
      <section className="relative overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-700 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-300/10 blur-3xl" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[1.1fr_.9fr]">
          <div className="relative">
            <span className="inline-flex rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-semibold">বাংলাদেশের ৬৪ জেলার স্থানীয় সেবা</span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-6xl">আপনার প্রয়োজন,<br/><span className="text-emerald-200">আপনার জেলায়।</span></h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/85">বাড়ির মেরামত, কৃষিকাজ, পরিবহন কিংবা শ্রমিক—নিজ এলাকার প্রয়োজনীয় সেবা খুঁজুন। অনলাইনে অথবা প্রতিনিধির সহায়তায় কাজের কথা জানান।</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/services/book" className="btn btn-warning btn-lg rounded-xl text-emerald-950">সেবা বুকিং করুন <ArrowRight size={18}/></Link>
              <Link href="/labor-jobs" className="btn btn-outline btn-lg rounded-xl border-white text-white hover:bg-white hover:text-emerald-950">শ্রমিকের কাজ খুঁজুন</Link>
            </div>
            <p className="mt-4 text-sm text-white/70">গ্রাহকের জন্য নাম ও মোবাইল নম্বরই যথেষ্ট। OTP নেই। শ্রমিক নিবন্ধন ফ্রি।</p>
          </div>
          <div className="relative grid grid-cols-2 gap-3 sm:gap-4">
            <Link href="/services/book" className="group rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15 sm:p-7">
              <Wrench size={30} className="text-emerald-200"/><h2 className="mt-4 text-xl font-bold">সেবা বুকিং</h2><p className="mt-2 text-sm leading-6 text-white/75">ইলেকট্রিশিয়ান, প্লাম্বার, এসি, গাড়ি ও অন্যান্য সেবা নিন।</p><span className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">বুকিং দিন <ArrowRight size={16}/></span>
            </Link>
            <Link href="/services/track" className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15 sm:p-7">
              <ClipboardList size={30} className="text-emerald-200"/><h2 className="mt-4 text-xl font-bold">সেবা ট্র্যাক</h2><p className="mt-2 text-sm leading-6 text-white/75">বুকিং আইডি দিয়ে কাজের অবস্থা জানুন।</p><span className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">অবস্থা দেখুন <ArrowRight size={16}/></span>
            </Link>
            <Link href="/labor-jobs" className="group rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15 sm:p-7">
              <Users size={30} className="text-emerald-200"/><h2 className="mt-4 text-xl font-bold">শ্রমিকের কাজ</h2><p className="mt-2 text-sm leading-6 text-white/75">দিনমজুর, কৃষি ও নির্মাণশ্রমিকের কাজ খুঁজুন।</p><span className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">কাজ দেখুন <ArrowRight size={16}/></span>
            </Link>
            <Link href="/workers/register" className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15 sm:p-7">
              <HardHat size={30} className="text-emerald-200"/><h2 className="mt-4 text-xl font-bold">শ্রমিক নিবন্ধন</h2><p className="mt-2 text-sm leading-6 text-white/75">নিজের এলাকার কাজ পেতে নাম লেখান।</p><span className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">ফ্রি নিবন্ধন <ArrowRight size={16}/></span>
            </Link>
            <Link href="/labor-jobs/new" className="rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15 sm:p-7">
              <HandCoins size={30} className="text-emerald-200"/><h2 className="mt-4 text-xl font-bold">কাজ পোস্ট</h2><p className="mt-2 text-sm leading-6 text-white/75">কতজন, কোথায়, কবে ও কত মজুরি—জানান।</p><span className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">কাজ দিন <ArrowRight size={16}/></span>
            </Link>
            <Link href="/labor-jobs/track" className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur transition hover:bg-white/15 sm:p-7">
              <ClipboardList size={30} className="text-emerald-200"/><h2 className="mt-4 text-xl font-bold">কাজের অবস্থা</h2><p className="mt-2 text-sm leading-6 text-white/75">আপনার কাজের আইডি দিয়ে অগ্রগতি দেখুন।</p><span className="mt-5 inline-flex items-center gap-2 font-semibold text-emerald-200">ট্র্যাক করুন <ArrowRight size={16}/></span>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
        <div className="max-w-2xl"><p className="font-bold text-primary">এক জায়গায় প্রয়োজনীয় সেবা</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">কী ধরনের সাহায্য দরকার?</h2><p className="mt-3 leading-7 text-base-content/65">আপনার এলাকার কাজ ও সেবার চাহিদা জানান। সেবার পরিধি ধাপে ধাপে সব জেলায় বাড়ানো হবে।</p></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({icon:Icon,title,detail})=><article key={title} className="rounded-2xl border border-base-300 bg-base-100 p-6 shadow-sm"><div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={25}/></div><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-base-content/65">{detail}</p></article>)}
        </div>
      </section>

      <section className="bg-base-200">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-16">
          <div className="text-center"><p className="font-bold text-primary">সহজ তিন ধাপ</p><h2 className="mt-2 text-3xl font-extrabold">যেভাবে সেবা পাবেন</h2></div>
          <div className="mt-9 grid gap-4 md:grid-cols-3">{steps.map(([number,title,detail])=><article key={number} className="rounded-2xl bg-base-100 p-6 shadow-sm"><span className="flex size-11 items-center justify-center rounded-full bg-primary text-lg font-extrabold text-primary-content">{number}</span><h3 className="mt-4 text-xl font-bold">{title}</h3><p className="mt-2 leading-7 text-base-content/65">{detail}</p></article>)}</div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-14 sm:px-8 md:grid-cols-2">
        <div className="rounded-3xl bg-emerald-950 p-7 text-white sm:p-9"><Users size={32} className="text-emerald-200"/><h2 className="mt-4 text-2xl font-extrabold">আপনি কি কাজ খুঁজছেন?</h2><p className="mt-3 leading-7 text-white/75">দিনমজুর, কৃষিশ্রমিক বা নির্মাণশ্রমিক হিসেবে সহজে নাম লেখান। পড়তে বা লিখতে অসুবিধা হলে প্রতিনিধি সাহায্য করবেন। কোনো অগ্রিম ফি নেই।</p><Link href="/workers/register" className="btn btn-warning mt-6 rounded-xl text-emerald-950">শ্রমিক হিসেবে নিবন্ধন</Link></div>
        <div className="rounded-3xl border border-base-300 bg-base-100 p-7 sm:p-9"><div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Headset size={28}/></div><h2 className="mt-4 text-2xl font-extrabold">অনলাইনে করতে অসুবিধা?</h2><p className="mt-3 leading-7 text-base-content/70">আপনার এলাকার সেবাবন্ধু প্রতিনিধির সহায়তায় কাজের তথ্য দেওয়া ও শ্রমিক নিবন্ধন করা যাবে। প্রতিনিধিরা তথ্য যাচাই করে পরবর্তী ব্যবস্থা নেবেন।</p><div className="mt-6 flex items-center gap-2 text-sm font-semibold text-primary"><ShieldCheck size={18}/> যাচাই করা তথ্য ও সহায়তামূলক ব্যবস্থা</div></div>
      </section>
    </main>
  );
}