import Link from "next/link";
import { ArrowRight, Users, MapPin, Sprout, HardHat, Wrench, Truck, ShieldCheck, Headset, HandCoins } from "lucide-react";

const services = [
  { icon: Wrench, title: "মেরামত ও টেকনিশিয়ান", detail: "ইলেকট্রিশিয়ান, প্লাম্বার, এসি ও ফ্রিজ মেরামত" },
  { icon: Sprout, title: "কৃষিকাজ", detail: "ধান কাটা, জমির কাজ ও কৃষিশ্রমিক" },
  { icon: HardHat, title: "নির্মাণ ও দৈনিক শ্রম", detail: "রাজমিস্ত্রি, নির্মাণশ্রমিক ও দিনমজুর" },
  { icon: Truck, title: "পরিবহন ও স্থানান্তর", detail: "পিকআপ, ট্রাক ও মালামাল বহন" },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-base-100">
      <section className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-700 text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 sm:px-8 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="inline-flex rounded-full border border-white/25 bg-white/10 px-4 py-2 text-sm font-semibold">বাংলাদেশের ৬৪ জেলার সেবা প্ল্যাটফর্ম</span>
            <h1 className="mt-6 text-4xl font-extrabold leading-tight sm:text-6xl">আপনার প্রয়োজন,<br/><span className="text-emerald-200">আপনার জেলায়।</span></h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-white/85">বাড়ি, কৃষি, মেরামত, পরিবহন কিংবা শ্রমিকের কাজ—নিজ এলাকার প্রয়োজনীয় সেবা খুঁজুন। অনলাইনে অথবা প্রতিনিধির সহায়তায় যোগাযোগ করুন।</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/labor-jobs" className="btn btn-warning btn-lg rounded-xl text-emerald-950">শ্রমিকের কাজ দেখুন <ArrowRight size={18}/></Link>
              <Link href="/labor-jobs/new" className="btn btn-outline btn-lg rounded-xl border-white text-white hover:bg-white hover:text-emerald-950">কাজ পোস্ট করুন</Link>
            </div>
            <p className="mt-4 text-sm text-white/70">শ্রমিক নিবন্ধন সম্পূর্ণ ফ্রি। কোনো OTP প্রয়োজন নেই।</p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur"><Users size={32}/><h2 className="mt-4 text-xl font-bold">শ্রমিক ও কর্মী</h2><p className="mt-2 text-sm text-white/75">নিজের এলাকায় কাজ খুঁজুন ও নিবন্ধন করুন।</p><Link className="mt-4 inline-flex items-center gap-2 font-semibold text-emerald-200" href="/workers/register">নিবন্ধন করুন <ArrowRight size={16}/></Link></div>
            <div className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur"><MapPin size={32}/><h2 className="mt-4 text-xl font-bold">জেলা ভিত্তিক</h2><p className="mt-2 text-sm text-white/75">জেলা ও উপজেলা অনুযায়ী কাজের তথ্য।</p></div>
            <div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur"><ShieldCheck size={32}/><h2 className="mt-4 text-xl font-bold">যাচাই ব্যবস্থা</h2><p className="mt-2 text-sm text-white/75">প্রতিনিধির যাচাইয়ের মাধ্যমে শ্রমিক নিবন্ধন।</p></div>
            <div className="mt-8 rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur"><Headset size={32}/><h2 className="mt-4 text-xl font-bold">সহায়তা</h2><p className="mt-2 text-sm text-white/75">ফোনে বা প্রতিনিধির মাধ্যমে কাজের তথ্য দিন।</p></div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div><p className="font-semibold text-primary">সেবাবন্ধুতে যা পাবেন</p><h2 className="mt-2 text-3xl font-extrabold sm:text-4xl">প্রয়োজনীয় সেবা এক জায়গায়</h2><p className="mt-3 max-w-2xl text-base-content/65">আপনার এলাকার কাজ ও সেবার চাহিদা সহজভাবে জানান। সেবার পরিধি ধাপে ধাপে সব জেলায় বাড়ানো হবে।</p></div>
          <Link href="/labor-jobs" className="btn btn-outline btn-primary rounded-xl">সব কাজ দেখুন <ArrowRight size={17}/></Link>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {services.map(({icon:Icon,title,detail})=><article key={title} className="rounded-2xl border border-base-300 bg-base-200/60 p-6"><div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={25}/></div><h3 className="mt-4 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-base-content/65">{detail}</p></article>)}
        </div>
      </section>

      <section className="bg-base-200">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 md:grid-cols-2">
          <div className="rounded-3xl bg-base-100 p-7 shadow-sm sm:p-9"><HandCoins className="text-primary" size={32}/><h2 className="mt-4 text-2xl font-extrabold">আপনার কাজের জন্য শ্রমিক দরকার?</h2><p className="mt-3 leading-7 text-base-content/70">কতজন শ্রমিক লাগবে, কোথায়, কোন তারিখে এবং মজুরি কত—তথ্য দিয়ে কাজ পোস্ট করুন। প্রতিনিধি যাচাই করে বিজ্ঞপ্তি প্রকাশে সহায়তা করবেন।</p><Link href="/labor-jobs/new" className="btn btn-primary mt-6 rounded-xl">কাজ পোস্ট করুন</Link></div>
          <div className="rounded-3xl bg-emerald-950 p-7 text-white shadow-sm sm:p-9"><Users size={32} className="text-emerald-200"/><h2 className="mt-4 text-2xl font-extrabold">আপনি কি কাজ খুঁজছেন?</h2><p className="mt-3 leading-7 text-white/75">দিনমজুর, কৃষিশ্রমিক বা নির্মাণশ্রমিক হিসেবে সহজে নাম লেখান। পড়তে বা লিখতে অসুবিধা হলে পরিবারের কাউকে বা প্রতিনিধিকে সাহায্য করতে বলুন। নিবন্ধন ফ্রি।</p><Link href="/workers/register" className="btn btn-warning mt-6 rounded-xl text-emerald-950">শ্রমিক হিসেবে নিবন্ধন</Link></div>
        </div>
      </section>
    </main>
  );
}
