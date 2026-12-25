import Link from "next/link";

const categories = [
  ["👷","সাধারণ দিনমজুর","দৈনিক শ্রম, মালামাল ওঠানো-নামানো"],
  ["🌾","কৃষিশ্রমিক","ধান কাটা, রোপণ, ফসল তোলা"],
  ["🧱","নির্মাণশ্রমিক","রাজমিস্ত্রি, সহকারী, রং ও নির্মাণকাজ"]
];

export default function LaborJobsPage() {
  return (
    <div className="min-h-screen bg-base-200 px-4 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="rounded-3xl bg-gradient-to-br from-emerald-950 to-emerald-700 p-7 text-white sm:p-10">
          <p className="text-sm font-semibold tracking-widest text-emerald-200">SEBABONDHU • ৬৪ জেলা</p>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-5xl">শ্রমিকের কাজ</h1>
          <p className="mt-3 max-w-2xl text-white/80">নিজ এলাকার কাজ খুঁজুন, অথবা প্রয়োজনীয় শ্রমিকের জন্য কাজের বিজ্ঞপ্তি দিন।</p>
          <div className="mt-7 flex flex-wrap gap-3"><Link href="/labor-jobs/new" className="btn btn-warning">কাজ পোস্ট করুন</Link><Link href="/workers/register" className="btn btn-outline border-white text-white hover:bg-white hover:text-emerald-900">শ্রমিক হিসেবে নিবন্ধন</Link></div>
        </div>
        <div className="mt-9 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-2xl font-bold">কাজের বিভাগ</h2><p className="mt-1 text-base-content/60">আপনার প্রয়োজন অনুযায়ী বিভাগ বেছে নিন।</p></div><span className="badge badge-success badge-outline">শ্রমিকের নিবন্ধন ফ্রি</span></div>
        <div className="mt-5 grid gap-4 md:grid-cols-3">{categories.map(([icon,title,desc])=><div key={title} className="card border border-base-300 bg-base-100 shadow-sm"><div className="card-body"><div className="text-4xl">{icon}</div><h3 className="card-title">{title}</h3><p className="text-base-content/65">{desc}</p><Link href="/labor-jobs/new" className="link link-primary mt-2">এই কাজে লোক খুঁজুন →</Link></div></div>)}</div>
        <div className="mt-8 rounded-2xl border border-dashed border-base-300 bg-base-100 p-8 text-center"><h3 className="text-xl font-bold">এখনো কোনো যাচাইকৃত কাজের বিজ্ঞপ্তি দেখানো হচ্ছে না</h3><p className="mx-auto mt-2 max-w-xl text-base-content/60">ডেটাবেজ ও আবেদন ব্যবস্থা যুক্ত হলে এখানে জেলা ও উপজেলা অনুযায়ী কাজের তালিকা দেখা যাবে।</p><Link href="/labor-jobs/new" className="btn btn-primary mt-5">প্রথম কাজটি পোস্ট করুন</Link></div>
      </div>
    </div>
  );
}
