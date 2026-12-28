import Link from "next/link";
import { ArrowLeft, Home, Building2, MapPin, Store, Users, PlusCircle, ShieldCheck } from "lucide-react";

const options=[
 {category:"house_rent",title:"বাসা ভাড়া",description:"পরিবারের বাসা, ফ্ল্যাট ও সাবলেট",icon:Home},
 {category:"hostel_mess",title:"মেস ও হোস্টেল",description:"ছাত্র-ছাত্রী ও চাকরিজীবীদের থাকার জায়গা",icon:Users},
 {category:"land_sale",title:"জমি বিক্রি",description:"জমির অবস্থান ও মালিকের যোগাযোগ",icon:MapPin},
 {category:"property_sale",title:"বাড়ি ও ফ্ল্যাট বিক্রি",description:"বাড়ি, ফ্ল্যাট ও অন্যান্য সম্পত্তি",icon:Building2},
 {category:"shop_rent",title:"দোকান ভাড়া",description:"বাজার, শপিং এলাকা ও বাণিজ্যিক স্পেস",icon:Store},
 {category:"office_rent",title:"অফিস ভাড়া",description:"অফিস, গুদাম ও ব্যবসার জায়গা",icon:Building2},
];

export default function HousingPage(){
 return <main className="min-h-screen bg-base-200 pb-10">
  <header className="bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-700 px-4 py-7 text-white">
   <div className="mx-auto max-w-5xl"><Link href="/" className="inline-flex items-center gap-2 text-sm text-white/80"><ArrowLeft size={16}/> মূল পেজে ফিরুন</Link>
    <div className="mt-5 flex items-center gap-3"><span className="flex size-12 items-center justify-center rounded-2xl bg-white/15"><Home size={27}/></span><div><p className="text-xs font-bold tracking-wider text-emerald-200">SEBABONDHU • PROPERTY & RENTALS</p><h1 className="text-2xl font-extrabold sm:text-3xl">বাসা, জমি ও ভাড়া</h1></div></div>
    <p className="mt-3 max-w-2xl text-sm leading-6 text-white/80">নিজ এলাকার বাসা, মেস, জমি, বাড়ি, দোকান ও অফিসের তালিকা খুঁজুন। মালিক বা অনুমোদিত প্রতিনিধি তথ্য জমা দিতে পারবেন।</p>
    <Link href="/places?submit=1&category=house_rent" className="btn btn-warning mt-4 text-emerald-950"><PlusCircle size={17}/> নতুন বিজ্ঞাপন জমা দিন</Link>
   </div>
  </header>
  <div className="mx-auto max-w-5xl px-3 pt-6 sm:px-6">
   <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{options.map(({category,title,description,icon:Icon})=><article key={category} className="rounded-2xl border border-base-300 bg-base-100 p-4 shadow-sm"><span className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><Icon size={23}/></span><h2 className="mt-3 font-extrabold">{title}</h2><p className="mt-1 text-sm text-base-content/60">{description}</p><div className="mt-4 flex flex-wrap gap-2"><Link href={"/places?category="+category} className="btn btn-primary btn-sm">তালিকা দেখুন</Link><Link href={"/places?submit=1&category="+category} className="btn btn-outline btn-sm">তথ্য যোগ করুন</Link></div></article>)}</section>
   <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-950"><div className="flex items-start gap-3"><ShieldCheck size={22} className="mt-0.5 shrink-0"/><div><h2 className="font-extrabold">নিরাপদ লেনদেনের সতর্কতা</h2><p className="mt-1 text-sm leading-6">সেবাবন্ধু বিজ্ঞাপন ও যোগাযোগের তথ্য প্রকাশ করে; জমি/বাড়ির মালিকানা, দলিল, ভাড়ার চুক্তি বা অর্থ লেনদেনের নিশ্চয়তা দেয় না। অগ্রিম টাকা পাঠানোর আগে নিজে পরিচয়, মালিকানা ও জায়গা সরেজমিনে যাচাই করুন। তথ্য Admin যাচাই না করা পর্যন্ত প্রকাশ হবে না।</p></div></div></section>
   <p className="mt-4 text-center text-xs text-base-content/55">ফোন নম্বর প্রকাশের জন্য মালিক/প্রতিষ্ঠানের স্পষ্ট অনুমতি আবশ্যক।</p>
  </div>
 </main>;
}
