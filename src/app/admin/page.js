"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const sections = [
  { href: "/admin/settings", title: "সব সেটিংস ও নিয়ন্ত্রণ", description: "হোমপেজ, যোগাযোগ, নোটিশ, সেবা, কমিশন ও ৬৪ জেলার সেটিংস নিয়ন্ত্রণ করুন।", icon: "⚙️" },
  { href: "/admin/bookings", title: "সেবা বুকিং", description: "নতুন বুকিং দেখুন, প্রতিনিধি ও সেবাদাতা বরাদ্দ করুন।", icon: "📋" },
  { href: "/admin/labor", title: "শ্রমিক ও কাজ", description: "বাইরের শ্রমিকের নিবন্ধন ও কাজের বিজ্ঞপ্তি।", icon: "👷" },
  { href: "/admin/company-workforce", title: "নিজস্ব কর্মী ও মজুরি", description: "কোম্পানির কর্মী নিবন্ধন, গ্রাহকের দর, কর্মী বরাদ্দ ও মজুরি হিসাব।", icon: "🧰" },
  { href: "/admin/providers", title: "সেবাদাতা", description: "নতুন সেবাদাতার আবেদন অনুমোদন বা বাতিল করুন।", icon: "🛠️" },
  { href: "/admin/shops", title: "দোকান তালিকা ও নিয়ন্ত্রণ", description: "৬৪ জেলার প্রকাশিত দোকান দেখুন; প্রয়োজন হলে ভুয়া তালিকা স্থগিত করুন।", icon: "🏪" },
  { href: "/admin/representatives", title: "প্রতিনিধি", description: "প্রতিনিধি যোগ করুন এবং দায়িত্বের জেলা নির্ধারণ করুন।", icon: "🧑‍💼" },
  { href: "/admin/complaints", title: "অভিযোগ", description: "গ্রাহকের অভিযোগ পর্যালোচনা ও সমাধান করুন।", icon: "🛡️" },
  { href: "/admin/listing-reports", title: "তালিকা নিরাপত্তা রিপোর্ট", description: "ভুয়া দোকান, স্থানীয় তালিকা, শ্রমিকের বিজ্ঞাপন ও হয়রানির রিপোর্ট যাচাই করুন।", icon: "🚩" },
  { href: "/admin/commissions", title: "সেবাদাতা কমিশন", description: "সেবাদাতার বকেয়া কমিশন ও পরিশোধ দেখুন।", icon: "💰" },
  { href: "/admin/company-finance", title: "কোম্পানির আয় ও লাভ", description: "দৈনিক, মাসিক ও ৬৪ জেলা অনুযায়ী আয়, ব্যয় ও নিট লাভ দেখুন।", icon: "📊" },
  { href: "/admin/representative-commissions", title: "প্রতিনিধি কমিশন", description: "প্রতিনিধির কমিশনের হার নির্ধারণ ও পেমেন্ট যাচাই করুন।", icon: "🧾" },
  { href: "/admin/promotion-posts", title: "কোম্পানির প্রচার পোস্ট", description: "কোম্পানির পোস্ট তৈরি করে ৬৪ জেলার অফিসারদের কাছে প্রকাশ করুন এবং শেয়ার রিপোর্ট দেখুন।", icon: "📢" },
  { href: "/admin/emergency", title: "জরুরি সহায়তা তথ্য", description: "৬৪ জেলার হাসপাতাল, থানা, অ্যাম্বুলেন্স, রক্তদাতা ও ফার্মেসির তথ্য যোগ ও যাচাই করুন।", icon: "🚑" },
  { href: "/admin/places", title: "সারা দেশের জায়গা ও সেবা", description: "হাসপাতাল, বাজার, পরিবহন, স্কুল, সরকারি অফিস ও স্থানীয় প্রতিষ্ঠানের তথ্য যোগ, সংশোধন ও যাচাই করুন।", icon: "🗺️" },
];

export default function AdminHomePage() {
  const { data: session, isPending } = authClient.useSession();
  const [authorized, setAuthorized] = useState(false);
  useEffect(() => {
    if (!session?.user?.email) { setAuthorized(false); return; }
    setAuthorized(session.user.email.toLowerCase() === "sastrading52@gmail.com");
  }, [session?.user?.email]);

  return <main className="min-h-screen bg-base-200 px-4 py-8">
    <div className="mx-auto max-w-5xl">
      <Link href="/" className="link link-primary text-sm">← মূল পেজ</Link>
      <header className="mt-4 rounded-3xl bg-gradient-to-r from-emerald-950 to-emerald-700 p-6 text-white sm:p-8">
        <p className="text-sm font-semibold text-emerald-200">SEBABONDHU • OWNER ADMIN</p>
        <h1 className="mt-2 text-3xl font-extrabold">অ্যাডমিন ড্যাশবোর্ড</h1>
        <p className="mt-2 text-sm text-white/75">সেবাবন্ধুর সব ব্যবস্থাপনা এক জায়গা থেকে।</p>
      </header>
      {isPending ? <p className="py-10 text-center">অ্যাকাউন্ট যাচাই হচ্ছে...</p> :
        !authorized ? <section className="mt-5 rounded-2xl border border-base-300 bg-base-100 p-6">
          <h2 className="text-xl font-bold">Owner Admin লগইন প্রয়োজন</h2>
          <p className="mt-2 text-sm text-base-content/65">অ্যাডমিন ব্যবস্থাপনা ব্যবহার করতে অনুমোদিত Owner Admin অ্যাকাউন্টে লগইন করুন।</p>
          <Link href="/admin/login" className="btn btn-primary mt-4">Admin Login</Link>
        </section> :
        <section className="mt-6 grid gap-3 sm:grid-cols-2">
          {sections.map(item => <Link key={item.href} href={item.href} className="flex min-h-32 items-start gap-4 rounded-2xl border border-base-300 bg-base-100 p-5 shadow-sm transition hover:border-primary">
            <span className="text-3xl" aria-hidden="true">{item.icon}</span>
            <span><strong className="block text-lg">{item.title}</strong><span className="mt-1 block text-sm leading-6 text-base-content/65">{item.description}</span><span className="mt-3 block text-sm font-bold text-primary">ব্যবস্থাপনা খুলুন →</span></span>
          </Link>)}
        </section>}
      <p className="mt-6 text-xs text-base-content/50">নিরাপত্তার জন্য প্রতিটি ব্যবস্থাপনা API-তে Owner Admin অনুমতি আলাদাভাবে যাচাই করা হয়।</p>
    </div>
  </main>;
}
