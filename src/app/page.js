import Link from "next/link";
import DataTransparencyNotice from "@/components/DataTransparencyNotice";
import { getPublicPlatformSettings } from "@/lib/platform-settings";
import {
  ArrowRight, BriefcaseBusiness, HardHat, Search, Store, HeartPulse,
  Wrench, Zap, Snowflake, CarFront, Tractor, Truck, Paintbrush, Home,
  Headset, ShieldCheck, MapPin, ClipboardList, Users, Building2,
} from "lucide-react";

const mainChoices = [
  {
    href: "/workers/register",
    icon: HardHat,
    title: "আমি কাজ খুঁজছি",
    description: "দিনমজুর, কৃষি ও নির্মাণকাজ",
    color: "bg-amber-100 text-amber-800",
  },
  {
    href: "/services/book",
    icon: Wrench,
    title: "আমি সেবা খুঁজছি",
    description: "মিস্ত্রি, ইলেকট্রিশিয়ান ও মেরামত",
    color: "bg-violet-100 text-violet-800",
  },
  {
    href: "/labor-jobs/new",
    icon: BriefcaseBusiness,
    title: "আমি কাজ দিতে চাই",
    description: "শ্রমিক বা কর্মী প্রয়োজন",
    color: "bg-sky-100 text-sky-800",
  },
];

const serviceTypes = [
  { icon: Zap, label: "ইলেকট্রিক" },
  { icon: Wrench, label: "প্লাম্বার ও মেরামত" },
  { icon: Snowflake, label: "এসি ও ফ্রিজ" },
  { icon: CarFront, label: "গাড়ি ও বাইক" },
  { icon: Tractor, label: "কৃষিকাজ" },
  { icon: Truck, label: "পরিবহন" },
  { icon: Paintbrush, label: "রং ও নির্মাণ" },
  { icon: Home, label: "ঘর ও পরিষ্কার" },
];

const moreLinks = [
  { href: "/labor-jobs", label: "এলাকার কাজ দেখুন", icon: Search },
  { href: "/shops", label: "দোকান খুঁজুন বা যোগ করুন", icon: Store },
  { href: "/places", label: "হাসপাতাল, স্কুল ও স্থানীয় প্রতিষ্ঠান", icon: Building2 },
  { href: "/services/track", label: "সেবা বুকিংয়ের অবস্থা", icon: ClipboardList },
  { href: "/labor-jobs/track", label: "কাজের আবেদনের অবস্থা", icon: MapPin },
  { href: "/workers/register", label: "শ্রমিক হিসেবে নাম লেখান", icon: Users },
  { href: "/complaints/new", label: "অভিযোগ বা সমস্যা জানান", icon: ShieldCheck },
];

export default async function HomePage() {
  const settings = await getPublicPlatformSettings();
  const branding = settings.site_branding || {};
  const home = settings.homepage_content || {};
  const notices = settings.public_notices || {};
  const features = settings.platform_features || {};
  const contact = settings.contact_info || {};
  const iconByKey = { zap: Zap, electric: Zap, wrench: Wrench, plumbing: Wrench, snowflake: Snowflake, car: CarFront, tractor: Tractor, truck: Truck, paintbrush: Paintbrush, home: Home, hardhat: HardHat, store: Store, building: Building2 };
  const dynamicServiceTypes = (settings.service_types || []).map(item => { const category = (settings.service_categories || []).find(c => c.id === item.category_id); const iconKey = String(category?.icon_key || "").toLowerCase(); return { label: item.name_bn, icon: iconByKey[iconKey] || Wrench }; });
  const publicServiceTypes = dynamicServiceTypes.length ? dynamicServiceTypes : serviceTypes;
  const visibleMainChoices = mainChoices.filter(choice => (features.show_labor !== false || choice.href !== "/workers/register" && choice.href !== "/labor-jobs/new") && (features.show_services !== false || choice.href !== "/services/book"));
  const visibleMoreLinks = moreLinks.filter(link => !(features.show_shops === false && link.href === "/shops") && !(features.show_labor === false && (link.href.startsWith("/labor-jobs") || link.href === "/workers/register")));
  const siteName = branding.site_name || "সেবাবন্ধু";
  const heroTitle = home.hero_title || "আপনার কী প্রয়োজন?";
  const heroSubtitle = home.hero_subtitle || "একটি বাটন চাপুন, শুরু করুন।";
  const heroDescription = home.hero_description || "সহজ বাংলায় নিজের এলাকার কাজ, শ্রমিক ও প্রয়োজনীয় সেবা খুঁজুন।";
  return (
    <main className="min-h-screen bg-base-200 pb-8">
      <section className="bg-gradient-to-br from-violet-950 via-violet-900 to-purple-700 px-4 pb-8 pt-7 text-white sm:px-6 sm:pb-10 sm:pt-9" style={branding.primary_color ? { backgroundImage: "linear-gradient(135deg, #2e1065, " + branding.primary_color + ")" } : undefined}>
        <div className="mx-auto max-w-4xl">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {branding.logo_url ? <img src={branding.logo_url} alt="" className="h-12 w-12 rounded-xl bg-white object-contain p-1" /> : null}
              <div>
              <p className="text-xs font-bold tracking-[.18em] text-violet-200">SEBABONDHU</p>
              <h1 className="mt-1 text-3xl font-black sm:text-4xl">{siteName}</h1>
              </div>
            </div>
            <span className="rounded-full border border-white/20 bg-white/10 px-3 py-2 text-xs font-bold">
              <MapPin size={14} className="mr-1 inline" /> ৬৪ জেলা
            </span>
          </div>
          <h2 className="mt-7 max-w-2xl text-2xl font-extrabold leading-snug sm:text-4xl">
            {heroTitle}
            <span className="mt-1 block text-violet-200">{heroSubtitle}</span>
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-6 text-white/85 sm:text-base">
            {heroDescription}
          </p>
          <div className="mt-5 flex flex-wrap gap-2 text-xs font-bold">
            <span className="rounded-full bg-white/10 px-3 py-2">OTP লাগবে না</span>
            <span className="rounded-full bg-white/10 px-3 py-2">শ্রমিক নিবন্ধন বিনামূল্যে</span>
            <span className="rounded-full bg-white/10 px-3 py-2">প্রতিনিধির সাহায্য পাবেন</span>
          </div>
        </div>
      </section>

      {features.maintenance_mode ? <div className="mx-auto mt-4 max-w-4xl px-3 sm:px-6"><div role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-950">সেবাবন্ধুতে রক্ষণাবেক্ষণের কাজ চলছে। কিছু সেবা সাময়িকভাবে সীমিত থাকতে পারে।</div></div> : null}
      {notices.notice_active && notices.announcement ? <div className="mx-auto mt-4 max-w-4xl px-3 sm:px-6"><div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm font-semibold text-amber-950">{notices.announcement}</div></div> : null}
      {notices.emergency_notice ? <div className="mx-auto mt-4 max-w-4xl px-3 sm:px-6"><div className="rounded-xl border border-rose-300 bg-rose-50 p-3 text-sm font-semibold text-rose-950">{notices.emergency_notice}</div></div> : null}

      <section className="mx-auto -mt-3 max-w-4xl px-3 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          {visibleMainChoices.map(({ href, icon: Icon, title, description, color }) => (
            <Link
              key={href}
              href={href}
              className="flex min-h-36 items-center gap-4 rounded-2xl border border-base-300 bg-base-100 p-4 shadow-md transition hover:-translate-y-0.5 hover:shadow-lg sm:min-h-44 sm:flex-col sm:items-start sm:justify-between sm:p-5"
            >
              <span className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${color}`}>
                <Icon size={30} />
              </span>
              <span className="min-w-0 flex-1 sm:w-full">
                <span className="block text-lg font-black leading-snug">{title}</span>
                <span className="mt-1 block text-sm leading-5 text-base-content/65">{description}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-sm font-extrabold text-primary">
                  এখানে চাপ দিন <ArrowRight size={16} />
                </span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {features.show_services === false ? null : <section className="mx-auto max-w-4xl px-4 pt-8 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Search size={23} /></span>
          <div>
            <h2 className="text-xl font-black">কোন সেবা দরকার?</h2>
            <p className="text-sm text-base-content/60">ছবি নয়, সহজ নাম দেখে বেছে নিন</p>
          </div>
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {publicServiceTypes.map(({ icon: Icon, label }) => (
            <Link key={label} href="/services/book" className="flex min-h-16 items-center gap-3 rounded-xl border border-base-300 bg-base-100 p-3 text-sm font-bold transition hover:border-primary">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={19} /></span>
              {label}
            </Link>
          ))}
        </div>
      </section>}

      {features.show_emergency === false ? null : <section className="mx-auto mt-7 max-w-4xl px-3 sm:px-6">
        <Link href="/emergency" className="flex items-center gap-4 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-950 shadow-sm">
          <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700"><HeartPulse size={30} /></span>
          <span className="min-w-0 flex-1">
            <span className="block text-lg font-black">জরুরি সাহায্য</span>
            <span className="mt-1 block text-sm text-rose-800">হাসপাতাল, অ্যাম্বুলেন্স, ফায়ার সার্ভিস ও রক্তদাতা</span>
          </span>
          <ArrowRight size={20} />
        </Link>
      </section>}

      <section className="mx-auto mt-7 max-w-4xl px-3 sm:px-6">
        <details className="group rounded-2xl border border-base-300 bg-base-100 shadow-sm">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 p-4 text-base font-extrabold">
            <span>আরও সেবা ও তথ্য</span>
            <span className="text-primary transition group-open:rotate-90"><ArrowRight size={20} /></span>
          </summary>
          <div className="grid gap-1 border-t border-base-300 p-2 sm:grid-cols-2">
            {visibleMoreLinks.map(({ href, label, icon: Icon }) => (
              <Link key={href} href={href} className="flex min-h-12 items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold hover:bg-base-200">
                <Icon size={18} className="shrink-0 text-primary" /> {label} <ArrowRight size={15} className="ml-auto text-base-content/40" />
              </Link>
            ))}
          </div>
        </details>
      </section>

      <section className="mx-auto mt-6 grid max-w-4xl gap-3 px-3 sm:grid-cols-2 sm:px-6">
        <div className="rounded-2xl bg-violet-950 p-5 text-white">
          <div className="flex items-center gap-2 text-violet-200"><Users size={21} /><span className="text-sm font-bold">সহজ সহায়তা</span></div>
          <h2 className="mt-2 text-xl font-black">অ্যাপ চালাতে সমস্যা?</h2>
          <p className="mt-2 text-sm leading-6 text-white/80">এলাকার প্রতিনিধি আপনাকে নাম লেখানো ও কাজ খুঁজে পেতে সাহায্য করবেন।</p>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-bold text-violet-200"><Headset size={17} /> সরাসরি সহায়তা {contact.support_phone ? <a className="underline" href={"tel:" + contact.support_phone}>{contact.support_phone}</a> : null} {contact.whatsapp_number ? <a className="underline" href={"https://wa.me/" + String(contact.whatsapp_number).replace(/[^0-9]/g, "")}>WhatsApp</a> : null} {contact.support_email ? <a className="underline" href={"mailto:" + contact.support_email}>ইমেইল</a> : null}</div>
        </div>
        <div className="rounded-2xl border border-base-300 bg-base-100 p-5">
          <div className="flex items-center gap-2 text-primary"><ShieldCheck size={21} /><span className="text-sm font-bold">নিরাপদ ব্যবহার</span></div>
          <h2 className="mt-2 text-xl font-black">সহজ, স্বচ্ছ ও যাচাইযোগ্য</h2>
          <p className="mt-2 text-sm leading-6 text-base-content/65">কাজ বা সেবা নেওয়ার আগে মূল্য, সময় ও যোগাযোগের তথ্য পরিষ্কারভাবে দেখুন।</p>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 pb-3 pt-6"><DataTransparencyNotice /></div>
      <footer className="mx-auto max-w-4xl px-4 text-center text-xs text-base-content/50">
        {branding.tagline || "সেবাবন্ধু • আপনার এলাকার প্রয়োজনীয় সেবা"}
        <span className="mx-2">·</span>
        <Link href="/complaints/new" className="link link-primary">অভিযোগ জানান</Link>
      </footer>
    </main>
  );
}
