"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Sun, Moon, Leaf, Menu, X } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session } = authClient.useSession();
  const [theme, setTheme] = useState("emerald");
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "emerald";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  const toggleTheme = () => {
    const next = theme === "forest" ? "emerald" : "forest";
    setTheme(next);
    localStorage.setItem("theme", next);
    document.documentElement.setAttribute("data-theme", next);
  };

  const handleLogout = async () => {
    await authClient.signOut();
    toast.success("লগআউট হয়েছে");
    router.push("/login");
  };

  const admin = session?.user?.email?.toLowerCase() === "sastrading52@gmail.com";
  const links = [
    { href: "/", label: "হোম" },
    { href: "/services/book", label: "সেবা বুকিং" },
    { href: "/company-workers/request", label: "নিজস্ব কর্মী সার্ভিস" },
    { href: "/services/track", label: "বুকিং ট্র্যাক" },
    { href: "/services/feedback", label: "রেটিং / অভিযোগ" },
    { href: "/safety", label: "নিরাপত্তা কেন্দ্র" },
    { href: "/labor-jobs", label: "কাজ খুঁজুন" },
    { href: "/labor-jobs/new", label: "কাজ পোস্ট" },
    { href: "/workers/register", label: "শ্রমিক নিবন্ধন" },
    { href: "/providers/register", label: "সেবাদাতা নিবন্ধন" },
    { href: "/labor-jobs/track", label: "কাজ ট্র্যাক" },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-base-300 bg-base-100/95 px-3 shadow-sm backdrop-blur sm:px-5">
      <div className="navbar mx-auto min-h-16 max-w-7xl px-0">
        <div className="navbar-start">
          <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl">
            <span className="rounded-xl bg-primary p-2 text-primary-content"><Leaf size={21}/></span>
            <span>সেবা<span className="text-primary">বন্ধু</span><small className="ml-2 hidden text-[10px] font-semibold tracking-widest text-base-content/50 sm:inline">SEBABONDHU</small></span>
          </Link>
        </div>
        <nav className="navbar-center hidden lg:flex">
          <ul className="menu menu-horizontal gap-1 px-1 text-sm font-semibold">
            {links.map(link=><li key={link.href}><Link href={link.href}>{link.label}</Link></li>)}
            {admin && <li><Link href="/admin/bookings">সেবা বুকিং Admin</Link></li>}
            {admin && <li><Link href="/admin/providers">সেবাদাতা অনুমোদন</Link></li>}
            {admin && <li><Link href="/admin/complaints">অভিযোগ ব্যবস্থাপনা</Link></li>}
            {session?.user && <li><Link href="/providers/dashboard">সেবাদাতা Dashboard</Link></li>}
            {admin && <li><Link href="/admin/labor">শ্রমিক Admin</Link></li>}
            {admin && <li><Link href="/admin/representatives">প্রতিনিধি নিয়ন্ত্রণ</Link></li>}
            {session?.user && <li><Link href="/representative">প্রতিনিধি ড্যাশবোর্ড</Link></li>}
          </ul>
        </nav>
        <div className="navbar-end gap-1 sm:gap-2">
          <button onClick={toggleTheme} aria-label="থিম পরিবর্তন" className="btn btn-circle btn-ghost btn-sm sm:btn-md">{theme === "forest" ? <Sun size={18}/> : <Moon size={18}/>}</button>
          {!session?.user ? <Link href="/login" className="btn btn-primary btn-sm rounded-xl sm:btn-md">প্রতিনিধি লগইন</Link> : <div className="hidden items-center gap-2 sm:flex"><span className="max-w-28 truncate text-xs text-base-content/60">{session.user.name}</span><button onClick={handleLogout} className="btn btn-outline btn-primary btn-sm rounded-xl">লগআউট</button></div>}
          <button onClick={()=>setMobileOpen(v=>!v)} aria-label="মেনু খুলুন" className="btn btn-ghost btn-square btn-sm lg:hidden">{mobileOpen?<X size={22}/>:<Menu size={22}/>}</button>
        </div>
      </div>
      {mobileOpen && <nav className="mx-auto max-w-7xl border-t border-base-300 pb-3 pt-2 lg:hidden"><ul className="menu w-full gap-1 font-semibold">{links.map(link=><li key={link.href}><Link onClick={()=>setMobileOpen(false)} href={link.href}>{link.label}</Link></li>)}{admin&&<li><Link href="/admin/bookings">সেবা বুকিং Admin</Link></li>}{admin&&<li><Link href="/admin/providers">সেবাদাতা অনুমোদন</Link></li>}{admin&&<li><Link href="/admin/complaints">অভিযোগ ব্যবস্থাপনা</Link></li>}{session?.user&&<li><Link href="/providers/dashboard">সেবাদাতা Dashboard</Link></li>}{admin&&<li><Link href="/admin/labor">শ্রমিক Admin</Link></li>}{admin&&<li><Link href="/admin/representatives">প্রতিনিধি নিয়ন্ত্রণ</Link></li>}{session?.user&&<li><Link href="/representative">প্রতিনিধি ড্যাশবোর্ড</Link></li>}{session?.user&&<li><button onClick={handleLogout}>লগআউট</button></li>}</ul></nav>}
    </header>
  );
}