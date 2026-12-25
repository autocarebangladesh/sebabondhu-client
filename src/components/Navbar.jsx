"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Sun, Moon, Leaf } from "lucide-react";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function Navbar() {
  const { data: session } = authClient.useSession();
  const [theme, setTheme] = useState("forest");
  const router = useRouter();

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme") || "forest";
    setTheme(savedTheme);
    document.documentElement.setAttribute("data-theme", savedTheme);
  }, []);

  useEffect(() => {
    if (session?.user?.email) {
      fetch(`${process.env.NEXT_PUBLIC_API_URL}/jwt`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: session.user.email }),
      })
        .then((res) => res.json())
        .then((data) => {
          if (data.token) {
            localStorage.setItem("access-token", data.token);
          }
        });
    } else {
      localStorage.removeItem("access-token");
    }
  }, [session]);

  const toggleTheme = () => {
    const nextTheme = theme === "forest" ? "emerald" : "forest";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const handleLogout = async () => {
    await authClient.signOut();
    localStorage.removeItem("access-token");
    toast.success("Logged out successfully");
    router.push("/login");
  };

  return (
    <div className="navbar bg-base-200/90 backdrop-blur-md sticky top-0 z-50 border-b border-primary/20 px-4 lg:px-12">
      <div className="navbar-start">
        <Link href="/" className="flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <span className="p-2 rounded-xl bg-primary text-primary-content">
            <Leaf size={22} />
          </span>
          <span>Seba<span className="text-primary">Bondhu</span></span>
        </Link>
      </div>

      <div className="navbar-center hidden md:flex">
        <ul className="menu menu-horizontal px-1 font-medium gap-2">
          <li><Link href="/">Home</Link></li>
          <li><Link href="/upcoming-events">Upcoming Events</Link></li>
          <li><Link href="/labor-jobs">শ্রমিকের কাজ</Link></li>
          {session?.user?.email?.toLowerCase() === "sastrading52@gmail.com" && <><li><Link href="/admin/labor">শ্রমিক Admin</Link></li><li><Link href="/admin/representatives">প্রতিনিধি Admin</Link></li></>}
          {session?.user && <li><Link href="/representative">প্রতিনিধি Dashboard</Link></li>}
          {session?.user && (
            <>
              <li><Link href="/create-event">Create Event</Link></li>
              <li><Link href="/manage-events">Manage Events</Link></li>
              <li><Link href="/joined-events">Joined Events</Link></li>
            </>
          )}
        </ul>
      </div>

      <div className="navbar-end gap-2">
        <Link href="/labor-jobs" className="btn btn-ghost btn-sm whitespace-nowrap">শ্রমিকের কাজ</Link>
        <button onClick={toggleTheme} className="btn btn-circle btn-ghost border border-primary/30">
          {theme === "forest" ? <Sun size={18} className="text-primary" /> : <Moon size={18} />}
        </button>

        {!session?.user ? (
          <Link href="/login" className="btn btn-primary rounded-full px-6">
            Login
          </Link>
        ) : (
          <div className="flex items-center gap-3">
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar tooltip tooltip-bottom"
                data-tip={session.user.name}
              >
                <div className="w-10 rounded-full ring ring-primary ring-offset-base-100 ring-offset-2">
                  <img
                    alt={session.user.name}
                    src={session.user.image || "https://i.ibb.co/5GzXkwq/user.png"}
                  />
                </div>
              </div>
              <ul
                tabIndex={0}
                className="menu menu-sm dropdown-content bg-base-200 rounded-box z-[1] mt-3 w-52 p-2 shadow-xl border border-primary/20"
              >
                <li><Link href="/profile">My Profile</Link></li>
                <li className="md:hidden"><Link href="/upcoming-events">Upcoming Events</Link></li>
                <li className="md:hidden"><Link href="/labor-jobs">শ্রমিকের কাজ</Link></li>
                {session?.user?.email?.toLowerCase() === "sastrading52@gmail.com" && <><li><Link href="/admin/labor">শ্রমিক Admin</Link></li><li><Link href="/admin/representatives">প্রতিনিধি Admin</Link></li></>}
                {session?.user && <li className="md:hidden"><Link href="/representative">প্রতিনিধি Dashboard</Link></li>}
                <li className="md:hidden"><Link href="/create-event">Create Event</Link></li>
                <li className="md:hidden"><Link href="/manage-events">Manage Events</Link></li>
                <li className="md:hidden"><Link href="/joined-events">Joined Events</Link></li>
              </ul>
            </div>
            <button onClick={handleLogout} className="btn btn-outline btn-primary btn-sm rounded-full">
              Logout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}