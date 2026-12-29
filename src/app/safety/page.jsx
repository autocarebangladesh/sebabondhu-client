import Link from "next/link";
import { ShieldCheck, AlertTriangle, PhoneCall, Eye } from "lucide-react";

const rules = [
  ["অগ্রিম টাকা দেবেন না", "চাকরি, শ্রমিক নিবন্ধন, বাসা দেখা বা কাজ পাইয়ে দেওয়ার নামে ব্যক্তিগত বিকাশ/নগদ নম্বরে অগ্রিম টাকা পাঠাবেন না।"],
  ["নিজে পরিচয় ও ঠিকানা যাচাই করুন", "দোকান, বাড়িওয়ালা, শ্রমিক, সেবাদাতা বা নিয়োগদাতার পরিচয়, ঠিকানা ও কাজের শর্ত সরাসরি যাচাই করুন।"],
  ["ব্যক্তিগত তথ্য গোপন রাখুন", "NID, ব্যাংক তথ্য, PIN, পাসওয়ার্ড বা OTP কাউকে দেবেন না। প্রয়োজনের অতিরিক্ত ব্যক্তিগত তথ্য পোস্ট করবেন না।"],
  ["নিরাপদ জায়গায় দেখা করুন", "প্রথম সাক্ষাৎ জনসমাগমস্থলে করুন। সম্ভব হলে পরিচিত কাউকে সঙ্গে রাখুন এবং কাজের মূল্য ও শর্ত লিখিতভাবে ঠিক করুন।"],
  ["জরুরি বিপদে দ্রুত সহায়তা নিন", "তাৎক্ষণিক বিপদ, সহিংসতা বা অপরাধের ক্ষেত্রে অ্যাপের অভিযোগের অপেক্ষা না করে জাতীয় জরুরি সেবা ৯৯৯-এ যোগাযোগ করুন।"],
];

export default function SafetyCenterPage() {
  return <main className="min-h-screen bg-base-200 px-4 py-8">
    <div className="mx-auto max-w-4xl">
      <Link href="/" className="link link-primary text-sm">← মূল পেজে ফিরুন</Link>
      <section className="mt-4 rounded-3xl bg-base-100 p-6 shadow-sm sm:p-9">
        <div className="flex items-center gap-3"><span className="rounded-2xl bg-success/10 p-3 text-success"><ShieldCheck size={30}/></span><div><span className="badge badge-success badge-outline">সবার নিরাপত্তা</span><h1 className="mt-1 text-3xl font-extrabold">সেবাবন্ধু নিরাপত্তা কেন্দ্র</h1></div></div>
        <p className="mt-4 leading-7 text-base-content/70">৬৪ জেলার ব্যবহারকারীদের নিরাপদে সেবা খুঁজতে সাহায্য করাই আমাদের লক্ষ্য। তবে কোনো অনলাইন তালিকা বা পরিচয়-চিহ্ন একা কাউকে শতভাগ নিরাপদ প্রমাণ করে না। লেনদেন ও সাক্ষাতের আগে নিজেও যাচাই করুন।</p>
        <div className="alert alert-warning mt-5"><AlertTriangle size={22}/><div><b>প্রতারণা থেকে সতর্ক থাকুন</b><p className="text-sm">সেবাবন্ধুর নাম ব্যবহার করে কেউ টাকা, PIN, OTP বা গোপন তথ্য চাইলে দেবেন না।</p></div></div>
        <h2 className="mt-8 text-xl font-bold">ব্যবহারের আগে এই ৫টি নিয়ম মানুন</h2>
        <div className="mt-4 space-y-4">{rules.map(([title,desc],i)=><article key={title} className="flex gap-3 rounded-2xl border border-base-300 p-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-base-200 font-bold">{i+1}</span><div><h3 className="font-bold">{title}</h3><p className="mt-1 text-sm leading-6 text-base-content/70">{desc}</p></div></article>)}</div>
        <h2 className="mt-8 text-xl font-bold">কোনো সমস্যা হলে</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <Link href="/complaints/new" className="rounded-2xl border border-base-300 p-4 hover:border-primary"><div className="flex items-center gap-2 font-bold"><PhoneCall size={18}/> বুকিং-সংক্রান্ত অভিযোগ</div><p className="mt-2 text-sm text-base-content/65">বুকিং আইডি ও বুকিংয়ের মোবাইল নম্বর দিয়ে সেবার অভিযোগ জমা দিন।</p></Link>
          <a href="tel:999" className="rounded-2xl border border-base-300 p-4 hover:border-error"><div className="flex items-center gap-2 font-bold"><AlertTriangle size={18}/> জরুরি সহায়তা: ৯৯৯</div><p className="mt-2 text-sm text-base-content/65">জীবন, নিরাপত্তা বা অপরাধসংক্রান্ত তাৎক্ষণিক বিপদে জাতীয় জরুরি সেবায় কল করুন।</p></a>
        </div>
        <div className="mt-6 rounded-2xl bg-base-200 p-4">
          <div className="flex items-center gap-2 font-bold"><Eye size={18}/> তথ্য যাচাইয়ের অবস্থা বুঝুন</div>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-6 text-base-content/70">
            <li>সরকারি উৎস থেকে আমদানি করা মানেই প্রতিষ্ঠানটি বর্তমানে চালু বা সেবার মান যাচাইকৃত—এমন নয়।</li>
            <li>যাচাইকৃত চিহ্ন থাকলেও মূল্য, ঠিকানা, লাইসেন্স ও পরিচয় নিজে নিশ্চিত করুন।</li>
            <li>ভুল বা পুরোনো তথ্য পেলে ব্যবহার বন্ধ করে প্রশাসনকে জানান।</li>
          </ul>
        </div>
        <p className="mt-6 text-xs leading-5 text-base-content/50">স্বচ্ছতা: বুকিং-সংক্রান্ত অভিযোগ `/complaints/new` থেকে জমা দিন। স্থানীয় স্থান, দোকান ও কাজের বিজ্ঞাপনে থাকা রিপোর্ট লিংক দিয়ে ভুল তথ্য, প্রতারণা বা নিরাপত্তাজনিত সমস্যা জানান। রিপোর্ট পেলেই কোনো তালিকা স্বয়ংক্রিয়ভাবে বন্ধ হয় না; Owner Admin যাচাই করে ব্যবস্থা নেন। সাধারণ প্রোফাইল রিপোর্ট সুবিধা এখনো নেই। জরুরি সেবার তথ্যও উৎস ও যাচাইয়ের অবস্থা অনুযায়ী প্রকাশ করতে হবে।</p>
      </section>
    </div>
  </main>;
}
