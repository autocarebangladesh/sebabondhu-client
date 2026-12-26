"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const OWNER_EMAIL = "sastrading52@gmail.com";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState(OWNER_EMAIL);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    if (email.trim().toLowerCase() !== OWNER_EMAIL) {
      setError("এই লগইন শুধু সেবাবন্ধুর Owner Admin-এর জন্য।");
      return;
    }
    setBusy(true);
    const { error: signInError } = await authClient.signIn.email({
      email: email.trim().toLowerCase(),
      password,
    });
    setBusy(false);
    if (signInError) {
      setError(signInError.message || "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।");
      return;
    }
    const token = localStorage.getItem("access-token");
    try {
      const response = await fetch("/api/admin/session", {
        method: "GET",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        cache: "no-store",
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.authorized) {
        await authClient.signOut();
        setError("এই অ্যাকাউন্টে Owner Admin অনুমতি নেই।");
        return;
      }
      router.replace("/admin");
    } catch {
      await authClient.signOut();
      setError("Admin অনুমতি যাচাই করা যায়নি। আবার চেষ্টা করুন।");
    }
  }

  return (
    <main className="min-h-[85vh] flex items-center justify-center bg-base-200 px-4 py-10">
      <section className="w-full max-w-md rounded-3xl border border-primary/20 bg-base-100 p-7 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-2xl text-primary-content">🔐</div>
          <p className="text-xs font-bold tracking-[0.2em] text-primary">SEBABONDHU • PRIVATE ACCESS</p>
          <h1 className="mt-2 text-2xl font-extrabold">Owner Admin Login</h1>
          <p className="mt-2 text-sm text-base-content/60">এই প্রবেশপথ শুধু অনুমোদিত মালিকের জন্য।</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="form-control w-full">
            <span className="label-text mb-2 font-semibold">Admin Email</span>
            <input type="email" required autoComplete="username" value={email}
              onChange={event => setEmail(event.target.value)} className="input input-bordered w-full" />
          </label>
          <label className="form-control w-full">
            <span className="label-text mb-2 font-semibold">Password</span>
            <input type="password" required autoComplete="current-password" value={password}
              onChange={event => setPassword(event.target.value)} className="input input-bordered w-full" />
          </label>
          {error ? <p role="alert" className="rounded-xl bg-error/10 p-3 text-sm text-error">{error}</p> : null}
          <button type="submit" disabled={busy} className="btn btn-primary w-full rounded-full">
            {busy ? "যাচাই হচ্ছে..." : "Admin Dashboard-এ প্রবেশ করুন"}
          </button>
        </form>
        <p className="mt-5 text-center text-xs text-base-content/50">সাধারণ Registration দিয়ে Admin অনুমতি পাওয়া যায় না।</p>
        <div className="mt-5 flex justify-center gap-4 text-sm">
          <Link href="/" className="link link-primary">হোম</Link>
          <Link href="/login" className="link link-primary">সাধারণ Login</Link>
        </div>
      </section>
    </main>
  );
}
