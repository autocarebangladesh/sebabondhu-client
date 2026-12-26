import Link from "next/link";
import { WifiOff } from "lucide-react";
export default function OfflinePage() {
  return <main className="grid min-h-[70vh] place-items-center px-5"><section className="max-w-md text-center"><WifiOff className="mx-auto text-primary" size={48}/><h1 className="mt-4 text-2xl font-bold">ইন্টারনেট সংযোগ নেই</h1><p className="mt-2 text-base-content/70">সংযোগ ফিরে এলে আবার চেষ্টা করুন। বুকিং ও তথ্য পাঠাতে ইন্টারনেট প্রয়োজন।</p><Link className="btn btn-primary mt-5" href="/">আবার চেষ্টা করুন</Link></section></main>;
}
