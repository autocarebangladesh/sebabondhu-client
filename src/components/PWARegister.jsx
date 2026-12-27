"use client";
import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";

export default function PWARegister() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const android = /android/i.test(window.navigator.userAgent);
    setIsAndroid(android);

    if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) {
      setInstalled(true);
    }

    const onPrompt = (event) => {
      event.preventDefault();
      setPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPrompt(null);
      setShowHelp(false);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);

    const register = () => navigator.serviceWorker?.register("/sw.js").catch(() => {});
    if ("serviceWorker" in navigator) {
      if (document.readyState === "complete") register();
      else window.addEventListener("load", register, { once: true });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!prompt) {
      setShowHelp((value) => !value);
      return;
    }
    prompt.prompt();
    await prompt.userChoice;
    setPrompt(null);
  }

  if (!isAndroid || installed) return null;

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        onClick={install}
        className="btn btn-primary btn-sm rounded-xl shadow-lg"
        aria-label="সেবাবন্ধু অ্যাপ ইনস্টল করুন"
      >
        {prompt ? <Download size={16} /> : <Smartphone size={16} />}
        অ্যাপ ইনস্টল করুন
      </button>
      {showHelp && (
        <div className="max-w-64 rounded-xl border border-base-300 bg-base-100 p-3 text-xs leading-5 shadow-lg">
          Chrome ব্রাউজারে “Install app” দেখালে সেটি নির্বাচন করুন। না দেখালে ব্রাউজারের ⋮ মেনু খুলে “Add to Home screen” চাপুন।
          <p className="mt-2 font-semibold">এটি ওয়েব অ্যাপ (PWA), আলাদা APK নয়। Android APK প্রকাশ হলে এখানে APK ডাউনলোডের ব্যবস্থা যোগ করা হবে।</p>
        </div>
      )}
    </div>
  );
}
