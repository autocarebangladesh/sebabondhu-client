export default function manifest() {
  return {
    id: "/",
    name: "সেবাবন্ধু — আপনার প্রয়োজন, আপনার জেলায়",
    short_name: "সেবাবন্ধু",
    description: "বাংলাদেশের ৬৪ জেলায় স্থানীয় সেবা, শ্রমিকের কাজ ও বুকিং প্ল্যাটফর্ম।",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    background_color: "#ffffff",
    theme_color: "#087f5b",
    lang: "bn",
    dir: "ltr",
    categories: ["business", "lifestyle", "utilities"],
    icons: [
      { src: "/icons/icon-192.svg", sizes: "192x192", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-512.svg", sizes: "512x512", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-maskable.svg", sizes: "512x512", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
