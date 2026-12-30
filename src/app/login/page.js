"use client";
import Link from "next/link";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [hasAuthenticated, setHasAuthenticated] = useState(false);
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!hasAuthenticated) {
      const { error } = await authClient.signIn.email({ email, password });
      if (error) {
        toast.error(error.message || "Invalid email or password");
        return;
      }
      setHasAuthenticated(true);
    }
    const token = localStorage.getItem("access-token");
    try {
      const access = await fetch("/api/representative/access", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ access_code: accessCode }),
      });
      const result = await access.json();
      if (!access.ok) {
        toast.error(result.error || "অফিসার Access Code যাচাই হয়নি");
        return;
      }
      toast.success("লগইন সফল হয়েছে");
      router.push(result.is_representative ? "/representative" : "/");
    } catch {
      toast.error("লগইন যাচাই করা যায়নি। আবার চেষ্টা করুন।");
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8">
      <div className="card w-full max-w-md bg-base-200 border border-primary/20 shadow-xl p-8">
        <p className="text-xs font-bold tracking-widest text-primary text-center mb-2">SEBABONDHU • USER ACCESS</p>
        <h2 className="text-3xl font-bold text-center mb-2">গ্রাহক / প্রতিনিধি লগইন</h2>
        <p className="text-sm text-center opacity-70 mb-6">আপনার Email ও Password দিয়ে প্রবেশ করুন।</p>
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="label"><span className="label-text">Email</span></label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => { setEmail(e.target.value); setHasAuthenticated(false); }}
              placeholder="you@example.com"
              autoComplete="username"
              className="input input-bordered w-full"
            />
          </div>
          <div>
            <label className="label"><span className="label-text">Password</span></label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => { setPassword(e.target.value); setHasAuthenticated(false); }}
              placeholder="••••••••"
              autoComplete="current-password"
              className="input input-bordered w-full"
            />
          </div>
          <div>
            <label className="label"><span className="label-text">অফিসার Access Code (শুধু প্রতিনিধিদের জন্য)</span></label>
            <input type="text" autoComplete="off" value={accessCode}
              onChange={(e) => setAccessCode(e.target.value.toUpperCase().replace(/[^A-F0-9]/g, "").slice(0, 16))}
              placeholder="প্রতিনিধিদের ১৬ অক্ষরের কোড" maxLength={16}
              className="input input-bordered w-full" />
            <p className="mt-1 text-xs opacity-65">গ্রাহকরা এই ঘর খালি রাখবেন। শুধু অনুমোদিত প্রতিনিধিরা Admin-এর দেওয়া কোড লিখবেন।</p>
          </div>
          <button type="submit" className="btn btn-primary w-full rounded-full">
            {hasAuthenticated ? "Access Code যাচাই করুন" : "Login"}
          </button>
        </form>

        <div className="mt-6 rounded-xl border border-primary/20 p-3 text-center">
          <p className="text-sm font-semibold">আপনি কি Owner Admin?</p>
          <Link href="/admin/login" className="btn btn-outline btn-primary btn-sm mt-2 w-full rounded-full">
            আলাদা Admin Login
          </Link>
        </div>

        <p className="text-center text-sm mt-6">
          New to SebaBondhu?{" "}
          <Link href="/register" className="text-primary font-bold hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}
