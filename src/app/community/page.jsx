import Link from "next/link";
import { ArrowLeft, BookOpen, GraduationCap, BriefcaseBusiness, Landmark, House, CloudSun, ShieldCheck, Phone, MapPin, ExternalLink, Users } from "lucide-react";

const groups = [
  { title: "শিক্ষা ও প্রশিক্ষণ", icon: GraduationCap, items: [
    ["স্কুল ও কলেজ", "নিজ জেলার শিক্ষা প্রতিষ্ঠানের তথ্য খুঁজুন।"],
    ["কোচিং ও টিউটর", "স্কুল-কলেজের পড়াশোনা, বাসায় শিক্ষক ও অনলাইন টিউটর।", "/places?category=tutor"],
    ["কারিগরি প্রশিক্ষণ", "কম্পিউটার, ড্রাইভিং, সেলাই, কৃষি ও দক্ষতা উন্নয়ন প্রশিক্ষণ।"],
    ["চাকরি ও স্থানীয় কাজ", "চাকরি, শিক্ষানবিশি, দিনমজুরি ও স্থানীয় কাজের সুযোগ।", "/labor-jobs"],
  ]},
  { title: "সরকারি ও নাগরিক সেবা", icon: Landmark, items: [
    ["ইউনিয়ন পরিষদ ও উপজেলা অফিস", "ঠিকানা, যোগাযোগ, সেবা ও অফিস সময়।"],
    ["ভূমি অফিস", "ভূমি অফিসের যোগাযোগ এবং সরকারি ভূমি সেবার নির্দেশনা।"],
    ["জন্মনিবন্ধন ও নাগরিক সেবা", "আবেদন কোথায় করবেন, কী কাগজ লাগবে এবং সরকারি লিংক।"],
    ["সরকারি হটলাইন", "জরুরি ও নাগরিক সহায়তার সরকারি নম্বর।", "/emergency"],
  ]},
  { title: "বাসা ও সম্পত্তি", icon: House, items: [
    ["বাসা ভাড়া", "জেলা, উপজেলা, এলাকা, ভাড়া ও কক্ষ অনুযায়ী বাসা খোঁজা।", "/housing"],
    ["জমি ও সম্পত্তি", "জমি/বাড়ির বিজ্ঞাপন এবং মালিক বা প্রতিনিধির যোগাযোগ।", "/housing"],
    ["দোকান ও অফিস ভাড়া", "ব্যবসার জায়গা ও অফিস স্পেস খোঁজা।", "/housing"],
    ["বাড়ি নির্মাণ ও মেরামত", "রাজমিস্ত্রি, ইলেকট্রিশিয়ান, প্লাম্বার ও নির্মাণসেবা।", "/services/book"],
  ]},
  { title: "আবহাওয়া ও স্থানীয় খবর", icon: CloudSun, items: [
    ["আবহাওয়া", "বৃষ্টি, তাপমাত্রা ও আবহাওয়ার পূর্বাভাস।"],
    ["বন্যা ও দুর্যোগ সতর্কতা", "বন্যা, ঘূর্ণিঝড়, বজ্রপাত ও অন্যান্য সতর্কবার্তা।"],
    ["স্থানীয় ঘোষণা ও খবর", "জেলা-উপজেলা ভিত্তিক গুরুত্বপূর্ণ ঘোষণা ও যাচাইকৃত খবর।", "/events"],
    ["দুর্যোগের হটলাইন", "দুর্যোগের আগাম বার্তা ও জরুরি যোগাযোগ।", "/emergency"],
  ]},
  { title: "নিরাপত্তা ও জরুরি যোগাযোগ", icon: ShieldCheck, items: [
    ["থানা ও পুলিশ", "জেলা-উপজেলা অনুযায়ী থানা, যোগাযোগ ও Maps।", "/emergency"],
    ["ফায়ার সার্ভিস ও অ্যাম্বুলেন্স", "জরুরি উদ্ধার ও চিকিৎসা পরিবহনের যোগাযোগ।", "/emergency"],
    ["নারী ও শিশু সহায়তা", "সরকারি সহায়তা নম্বর ও প্রয়োজনীয় নির্দেশনা।", "/emergency"],
    ["নিখোঁজ ব্যক্তি", "নিখোঁজ সংক্রান্ত তথ্য জানানোর নিরাপদ সহায়তা ব্যবস্থা।"],
  ]},
];

const officialLinks = [
  ["বাংলাদেশ জাতীয় তথ্য বাতায়ন", "https://bangladesh.gov.bd/"],
  ["জাতীয় ভূমি সেবা", "https://land.gov.bd/"],
  ["জন্ম ও মৃত্যু নিবন্ধন", "https://bdris.gov.bd/"],
  ["বাংলাদেশ আবহাওয়া অধিদপ্তর", "https://bmd.gov.bd/"],
  ["বন্যা পূর্বাভাস ও সতর্কীকরণ কেন্দ্র", "https://ffwc.gov.bd/"],
];

export default function CommunityServicesPage() {
  return <main className="min-h-screen bg-base-200 pb-10">
    <header className="bg-gradient-to-br from-violet-950 via-violet-900 to-purple-800 px-4 py-7 text-white sm:px-7">
      <div className="mx-auto max-w-5xl">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-white/80"><ArrowLeft size={16}/> মূল পেজে ফিরুন</Link>
        <div className="mt-5 flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><Users size={27}/></span><div><p className="text-xs font-bold tracking-wider text-purple-200">SEBABONDHU • 64 DISTRICTS</p><h1 className="text-2xl font-extrabold sm:text-3xl">শিক্ষা, নাগরিক ও জীবনসেবা</h1></div></div>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">শিক্ষা, চাকরি, সরকারি অফিস, বাসা-সম্পত্তি, আবহাওয়া, স্থানীয় খবর ও নিরাপত্তা—নিজ জেলার প্রয়োজনীয় তথ্য এক জায়গায়।</p>
      </div>
    </header>
    <div className="mx-auto max-w-5xl space-y-6 px-3 pt-6 sm:px-6">
      {groups.map(({title,icon:Icon,items}) => <section key={title} className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={22}/></span><h2 className="text-lg font-extrabold">{title}</h2></div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {items.map(([name,desc,href]) => <article key={name} className="rounded-xl border border-base-300 p-3">
            <h3 className="font-bold">{name}</h3><p className="mt-1 text-sm leading-5 text-base-content/65">{desc}</p>
            {href ? <Link href={href} className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-primary">সেবা দেখুন <ExternalLink size={14}/></Link> : <span className="mt-3 inline-block rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800">স্থানীয় তালিকা ও যাচাই ব্যবস্থা ধাপে ধাপে যুক্ত হচ্ছে</span>}
          </article>)}
        </div>
      </section>)}
      <section className="rounded-2xl border border-base-300 bg-base-100 p-4 sm:p-5">
        <div className="flex items-center gap-2"><Landmark size={20}/><h2 className="font-extrabold">সরকারি ওয়েবসাইট</h2></div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">{officialLinks.map(([name,url])=><a key={url} href={url} target="_blank" rel="noreferrer" className="flex items-center justify-between rounded-xl border border-base-300 p-3 text-sm font-semibold hover:border-primary">{name}<ExternalLink size={15}/></a>)}</div>
        <p className="mt-3 text-xs leading-5 text-base-content/55">সরকারি ওয়েবসাইটের ঠিকানা বা সেবা পরিবর্তিত হতে পারে। আবেদন বা অর্থ জমা দেওয়ার আগে ঠিকানাটি যাচাই করুন।</p>
      </section>
      <section className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-950"><div className="flex gap-3"><BookOpen size={21}/><div><h2 className="font-extrabold">তথ্য প্রকাশের নীতি</h2><p className="mt-1 text-sm leading-6">স্কুল, অফিস, বাড়িভাড়া, স্থানীয় খবর ও নিরাপত্তা সংক্রান্ত তালিকা প্রকাশের আগে উৎস ও যোগাযোগ যাচাই করতে হবে। আবহাওয়া ও দুর্যোগ সতর্কতা সরকারি উৎস থেকে দেখাতে হবে। সেবাবন্ধু নিজে সরকারি কর্তৃপক্ষ নয়।</p></div></div></section>
    </div>
  </main>;
}
