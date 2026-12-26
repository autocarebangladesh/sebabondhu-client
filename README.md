# সেবাবন্ধু (SEBABONDHU)

বাংলাদেশের ৬৪ জেলার মানুষের জন্য স্থানীয় সেবা, জরুরি তথ্য, কাজ ও শ্রমিক খোঁজার একক মোবাইল-প্রথম ওয়েব অ্যাপ (PWA)।

## প্রধান সুবিধা
- **সেবা বুকিং:** ইলেকট্রিশিয়ান, প্লাম্বার, এসি/ফ্রিজ মেরামত, পরিবহন, নির্মাণ, পরিচ্ছন্নতা, কৃষিসহ স্থানীয় সেবা।
- **শ্রমিক ও কাজ:** দিনমজুর, কৃষিশ্রমিক ও নির্মাণশ্রমিকদের কাজ খোঁজা; গ্রাহকের কাজের বিবরণ, লোকসংখ্যা, তারিখ ও মজুরি দিয়ে কাজ পোস্ট।
- **কোম্পানির শ্রমিক ব্যবস্থাপনা:** কর্মী, কাজের অর্ডার, দায়িত্ব বণ্টন ও মজুরি হিসাব।
- **জরুরি ডিরেক্টরি:** যাচাইকৃত হাসপাতাল, পুলিশ ও অন্যান্য জরুরি সহায়তা।
- **এলাকা এক্সপ্লোর:** বিভাগ, জেলা, উপজেলা ও ইউনিয়নভিত্তিক প্রতিষ্ঠান/সেবা খোঁজা।
- **কমিউনিটি ও স্থানীয় দোকান:** স্থানীয় তথ্য, ব্যবসা ও কমিউনিটি কার্যক্রম।
- **প্রতিনিধি ব্যবস্থা:** স্থানীয় সহায়তা, পরিচয় যাচাই এবং যাচাইকৃত কমিশন হিসাব।
- **Admin:** সেবা, বুকিং, প্রতিনিধি, জরুরি তথ্য ও স্থানীয় প্রতিষ্ঠানের ব্যবস্থাপনা।
- **PWA:** সমর্থিত মোবাইল ব্রাউজার থেকে হোম স্ক্রিনে ইনস্টল করা যায়; সীমিত offline fallback রয়েছে।

## প্রযুক্তি
- Next.js 16, React 19
- Supabase (Postgres, Auth, RLS)
- GitHub Actions (test, lint, production build)
- Vercel deployment

## স্থানীয়ভাবে চালানো
1. Node.js 22 ব্যবহার করুন।
2. `npm ci`
3. Supabase project-এর URL ও publishable/anon key-সহ প্রয়োজনীয় environment variables Vercel Project Settings এবং ব্যবহৃত Supabase helper-এর নাম অনুযায়ী `.env.local`-এ দিন।
4. `npm run dev`

কোনো `service_role` বা secret key কখনো browser bundle, Git repository বা public documentation-এ রাখবেন না।

## যাচাই
- `npm test` — automated Node tests
- `npm run lint` — ESLint
- `npm run build` — Next.js production build

GitHub Actions-এ Pull Request এবং `main`/`feature/labor-marketplace` branch push-এ এই checks চলে।

## Supabase ও Admin সেটআপ
- `supabase/migrations/`-এর migration-গুলো project-এর migration history যাচাই করে প্রয়োগ করতে হবে; production-এ একই migration দ্বিতীয়বার অন্ধভাবে চালাবেন না।
- Owner Admin Auth user ও অনুমোদিত role নিরাপদে Supabase Dashboard থেকে তৈরি করতে হবে।
- `local_places` এবং `emergency_directory`-এ কেবল নির্ভরযোগ্য উৎস থেকে যাচাইকৃত তথ্য প্রকাশ করতে হবে। খালি directory-কে populated বলে প্রচার করা যাবে না।

## প্রকাশনা
Production deployment-এর জন্য Vercel project-এ সঠিক GitHub repository, `main` production branch এবং environment variables নিশ্চিত করুন। Deploy status `Ready` হলেই নতুন commit live হয়েছে ধরে নেবেন না—deployment-এর source commit মিলিয়ে দেখুন।