import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PWARegister from "@/components/PWARegister";
import MobileAppNav from "@/components/MobileAppNav";
import DataTransparencyNotice from "@/components/DataTransparencyNotice";
import { Toaster } from "react-hot-toast";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"] });

export const metadata = {
  title: "সেবাবন্ধু | আপনার প্রয়োজন, আপনার জেলায়",
  description: "বাংলাদেশের ৬৪ জেলায় স্থানীয় সেবা, শ্রমিকের কাজ এবং কাজের বিজ্ঞপ্তির প্ল্যাটফর্ম।",
  applicationName: "সেবাবন্ধু",
  appleWebApp: { capable: true, title: "সেবাবন্ধু", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  icons: { icon: [{ url: "/icons/icon-192.svg", type: "image/svg+xml" }], apple: "/icons/icon-192.svg" },
};

export const viewport = { themeColor: "#087f5b", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="bn" data-theme="emerald">
      <body className={`${jakarta.className} min-h-screen flex flex-col bg-base-100 text-base-content`}>
        <Toaster position="top-right" />
        <Navbar />
        <DataTransparencyNotice />
        <div className="fixed bottom-[5.25rem] right-3 z-[60] lg:bottom-4"><PWARegister /></div>
        <main className="flex-grow pb-20 lg:pb-0">{children}</main>
        <MobileAppNav />
        <Footer />
      </body>
    </html>
  );
}