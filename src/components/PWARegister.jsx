"use client";
import { useEffect, useState } from "react";
import { Download, Smartphone } from "lucide-react";

export default function PWARegister() {
  const [prompt, setPrompt] = useState(null);
  const [installed, setInstalled] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone) setInstalled(true);
    const onPrompt = (event) => { event.preventDefault(); setPrompt(event); };
    const onInstalled = () => { setInstalled(true); setPrompt(null); setShowHelp(false); };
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
    if (!prompt) { setShowHelp((value) => !value); return; }
    prompt.prompt();
    await prompt.userChoice;
    setPrompt(null);
  }
  if (installed) return <span className="hidden" aria-hidden="true">সেবাবন্ধু অ্যাপ চালু</span>;
  return <div className="flex flex-col items-end gap-1">
    <button type="button" onClick={install} className="btn btn-primary btn-sm rounded-xl shadow-lg" aria-label="সেবাবন্ধু অ্যাপ ইনস্টল করুন">
      {prompt ? <Download size={16}/> : <Smartphone size={16}/>} অ্যাপ ইনস্টল
    </button>
    {showHelp && <div className="max-w-64 rounded-xl border border-base-300 bg-base-100 p-3 text-xs shadow-lg">
      <b>Android:</b> ব্রাউজারের ⋮ মেনু খুলে “Install app” বা “Add to Home screen” চাপুন।<br/>
      <b>iPhone:</b> Share চাপুন, তারপর “Add to Home Screen” নির্বাচন করুন।
    </div>}
  </div>;
}
