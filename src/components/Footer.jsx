import Link from "next/link";
import { Leaf, MapPin, ShieldCheck } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-base-300 bg-base-200">
      <div className="mx-auto grid max-w-7xl gap-9 px-5 py-10 sm:px-8 md:grid-cols-3">
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold">
            <span className="rounded-xl bg-primary p-2 text-primary-content"><Leaf size={20}/></span>
            <span>সেবাবন্ধু</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-7 text-base-content/65">আপনার এলাকার প্রয়োজনীয় সেবা, শ্রমিকের কাজ এবং স্থানীয় কর্মীর সঙ্গে যোগাযোগের সহজ মাধ্যম।</p>
          <p className="mt-3 flex items-center gap-2 text-sm text-base-content/60"><MapPin size={16}/> বাংলাদেশ • ৬৪ জেলা</p>
        </div>
        <div>
          <h3 className="font-bold">দ্রুত লিংক</h3>
          <ul className="mt-3 space-y-3 text-sm text-base-content/70">
            <li><Link href="/labor-jobs" className="hover:text-primary">শ্রমিকের কাজ খুঁজুন</Link></li>
            <li><Link href="/labor-jobs/new" className="hover:text-primary">শ্রমিকের কাজ পোস্ট করুন</Link></li>
            <li><Link href="/workers/register" className="hover:text-primary">শ্রমিক নিবন্ধন</Link></li>
            <li><Link href="/labor-jobs/track" className="hover:text-primary">কাজের অবস্থা দেখুন</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="font-bold">নিরাপত্তা ও সহায়তা</h3>
          <ul className="mt-3 space-y-3 text-sm text-base-content/70">
            <li><Link href="/safety" className="hover:text-primary">নিরাপত্তা কেন্দ্র</Link></li>
            <li><Link href="/complaints/new" className="hover:text-primary">বুকিং-সংক্রান্ত অভিযোগ</Link></li>
            <li><Link href="/listings/report" className="hover:text-primary">ভুয়া তথ্য বা হয়রানির রিপোর্ট</Link></li>
          </ul>
          <p className="mt-3 flex items-start gap-2 text-sm leading-7 text-base-content/70"><ShieldCheck size={18} className="mt-1 shrink-0 text-primary"/> শ্রমিক নিবন্ধন ফ্রি। কাজ পাওয়ার নামে কাউকে অগ্রিম টাকা দেবেন না। প্রতিনিধির মাধ্যমে পরিচয় যাচাই করা হবে।</p>
        </div>
      </div>
      <div className="border-t border-base-300 px-5 py-4 text-center text-xs text-base-content/55">© {new Date().getFullYear()} সেবাবন্ধু (SEBABONDHU)। সর্বস্বত্ব সংরক্ষিত।</div>
    </footer>
  );
}