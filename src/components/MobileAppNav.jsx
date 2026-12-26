"use client";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {useState} from "react";
import {Home, Wrench, HardHat, ClipboardList, Menu, X, UserRound, PlusCircle, Search, ShieldCheck, Store, LogIn} from "lucide-react";
const primary=[
 {href:"/",label:"হোম",Icon:Home,match:p=>p==="/"},
 {href:"/services/book",label:"সেবা",Icon:Wrench,match:p=>p.startsWith("/services/book")},
 {href:"/labor-jobs",label:"কাজ",Icon:HardHat,match:p=>p.startsWith("/labor-jobs")||p.startsWith("/workers")},
 {href:"/services/track",label:"ট্র্যাক",Icon:ClipboardList,match:p=>p.startsWith("/services/track")||p.startsWith("/labor-jobs/track")},
];
export default function MobileAppNav(){
 const path=usePathname();const [more,setMore]=useState(false);
 const links=[
  ["/services/book","সেবা বুকিং",Wrench],["/services/track","বুকিং ট্র্যাক",ClipboardList],
  ["/labor-jobs","শ্রমিকের কাজ",HardHat],["/labor-jobs/new","কাজ পোস্ট করুন",PlusCircle],
  ["/workers/register","শ্রমিক নিবন্ধন",UserRound],["/providers/register","সেবাদাতা নিবন্ধন",Store],
  ["/providers/dashboard","সেবাদাতা Dashboard",Store],["/representative","প্রতিনিধি Dashboard",ShieldCheck],
  ["/login","প্রতিনিধি / Admin লগইন",LogIn]
 ];
 return <>
  {more&&<><button aria-label="মেনু বন্ধ করুন" className="fixed inset-0 z-[70] bg-black/40" onClick={()=>setMore(false)}/><section className="fixed bottom-[calc(4.5rem+env(safe-area-inset-bottom))] right-3 z-[80] max-h-[65vh] w-[min(21rem,calc(100vw-1.5rem))] overflow-y-auto rounded-2xl border border-base-300 bg-base-100 p-3 shadow-2xl"><div className="mb-2 flex items-center justify-between px-2"><b>আরও সেবা</b><button className="btn btn-ghost btn-sm btn-circle" onClick={()=>setMore(false)} aria-label="বন্ধ"><X size={18}/></button></div><div className="grid grid-cols-2 gap-2">{links.map(([href,label,Icon])=><Link key={href} onClick={()=>setMore(false)} href={href} className="flex min-h-16 items-center gap-2 rounded-xl bg-base-200 p-3 text-sm font-semibold hover:bg-primary/10"><Icon size={19} className="shrink-0 text-primary"/><span>{label}</span></Link>)}</div></section></>}
  <nav aria-label="প্রধান অ্যাপ নেভিগেশন" className="fixed inset-x-0 bottom-0 z-[65] border-t border-base-300 bg-base-100/95 shadow-[0_-6px_24px_rgba(0,0,0,.08)] backdrop-blur lg:hidden" style={{paddingBottom:"env(safe-area-inset-bottom)"}}>
   <div className="mx-auto grid max-w-xl grid-cols-5">
    {primary.map(({href,label,Icon,match})=><Link key={href} href={href} className={"flex min-h-[4.15rem] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition "+(match(path)?"text-primary":"text-base-content/60")}><Icon size={21} strokeWidth={match(path)?2.6:2}/><span>{label}</span>{match(path)&&<span className="absolute bottom-1 h-1 w-5 rounded-full bg-primary"/>}</Link>)}
    <button type="button" onClick={()=>setMore(v=>!v)} aria-expanded={more} className={"flex min-h-[4.15rem] flex-col items-center justify-center gap-1 text-[11px] font-semibold "+(more?"text-primary":"text-base-content/60")}><Menu size={21}/><span>আরও</span></button>
   </div>
  </nav>
 </>;
}