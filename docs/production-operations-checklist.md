# সেবাবন্ধু — প্রকাশনা ও পরিচালনা চেকলিস্ট

এই নথি Production-এ নিরাপদে প্রকাশ এবং প্রথম জেলা চালুর আগে ব্যবহার করুন। কোনো ধাপ যাচাই না করে সম্পন্ন হিসেবে চিহ্নিত করবেন না।

## ১. Production প্রকাশনা

- [ ] Vercel-এর সঠিক project **`sebabondhu-client`**-এ GitHub repository `autocarebangladesh/sebabondhu-client` যুক্ত আছে। পুরোনো/ভুল `sebabondhu-client-fnit` project ব্যবহার করবেন না।
- [ ] Production Branch `main`।
- [ ] Vercel Environment Variables-এ অ্যাপের source code-এ ব্যবহৃত সব প্রয়োজনীয় variable আছে; Preview ও Production environment আলাদাভাবে যাচাই করুন।
- [ ] Supabase URL এবং public/publishable client key সঠিক project-এর; কোনো service-role/secret key কখনো `NEXT_PUBLIC_*`, browser bundle, Git বা public log-এ নয়।
- [ ] Build শেষ হলে Deployment-এর source commit SHA GitHub-এর `main` commit-এর সঙ্গে মিলিয়ে দেখুন।
- [ ] Deployment status `Ready` এবং production URL-এ smoke test—দুটিই নিশ্চিত করুন। পুরোনো Ready deployment নতুন code প্রকাশের প্রমাণ নয়।

### প্রকাশের পর Smoke Test

- [ ] Home page মোবাইল Chrome-এ খোলে।
- [ ] সেবা ক্যাটাগরি ও বুকিং ফর্ম দেখা যায়; test booking ছাড়া বাস্তব গ্রাহকের অর্ডার তৈরি করবেন না।
- [ ] শ্রমিক নিবন্ধন, কাজ পোস্ট ও আবেদন flow পরীক্ষা করা হয়েছে test account দিয়ে।
- [ ] জেলা → উপজেলা → ইউনিয়ন নির্বাচন সঠিকভাবে কাজ করে।
- [ ] জরুরি ও Explore directory-তে শুধু Active/Verified তথ্য দেখা যায়।
- [ ] Admin login এবং অনুমোদিত Admin route পরীক্ষা করা হয়েছে।
- [ ] PWA install prompt এবং offline fallback পরীক্ষা করা হয়েছে।
- [ ] Browser console, server logs এবং Supabase logs-এ নতুন error নেই।

## ২. Supabase ও Admin নিরাপত্তা

- [ ] Production migration history দেখে নিশ্চিত করুন migration আগে প্রয়োগ হয়েছে কি না; একই migration অন্ধভাবে দ্বিতীয়বার চালাবেন না।
- [ ] Owner Admin account Supabase Auth Dashboard থেকে নিরাপদে তৈরি/আমন্ত্রণ করুন।
- [ ] Admin role ও owner email gate server-side যাচাই করুন; শুধু UI লুকিয়ে রাখা access control নয়।
- [ ] `service_role` key কেবল server-side secret হিসেবে রাখুন; কাউকে chat বা issue-তে পাঠাবেন না।
- [ ] RLS enabled থাকলেই policy সঠিক প্রমাণ হয় না—প্রতিটি role দিয়ে read/write access পরীক্ষা করুন।
- [ ] Backup ও restore পদ্ধতি যাচাই করুন; production data পরিবর্তনের আগে backup নিন।

## ৩. জেলা/উপজেলা পর্যায়ের তথ্য প্রকাশ

- [ ] প্রতিটি তথ্যের নাম, পূর্ণ ঠিকানা, ফোন, বিভাগ/জেলা/উপজেলা, category, উৎস এবং সর্বশেষ যাচাইয়ের তারিখ সংগ্রহ করুন।
- [ ] ফোন নম্বর ও ঠিকানা দ্বিতীয় উৎস/প্রতিষ্ঠানের সঙ্গে মিলিয়ে যাচাই করুন।
- [ ] জরুরি নম্বর সরকারি বা সংশ্লিষ্ট প্রতিষ্ঠানের নির্ভরযোগ্য উৎস থেকে যাচাই করুন।
- [ ] যাচাইকারী প্রতিনিধি/Admin-এর পরিচয় ও যাচাইয়ের তারিখ সংরক্ষণ করুন।
- [ ] যাচাই না হওয়া তথ্য Pending রাখুন; জরুরি বা স্থানীয় directory-তে প্রকাশ করবেন না।
- [ ] প্রতিষ্ঠান বন্ধ/নম্বর বদলালে দ্রুত Suspend বা Update করুন।
- [ ] ব্যক্তিগত তথ্য বা সম্মতি ছাড়া কারও ফোন/ঠিকানা প্রকাশ করবেন না।

## ৪. প্রতিনিধি ও কমিশন পরিচালনা

- [ ] প্রতিনিধি নিয়োগের আগে পরিচয় ও এলাকা Admin/দায়িত্বপ্রাপ্ত কর্মী যাচাই করবেন।
- [ ] প্রতিনিধিকে নির্দিষ্ট জেলা/উপজেলা দায়িত্ব লিখিতভাবে দিন।
- [ ] কমিশন কেবল নীতিমালা অনুযায়ী যোগ্য ও যাচাইকৃত সম্পন্ন কাজ/লেনদেনের ভিত্তিতে হিসাব হবে।
- [ ] মাস শেষে ledger, বাতিল/ফেরত/অভিযোগ এবং duplicate entry যাচাই করুন।
- [ ] যাচাই শেষে মাসে একবার পেমেন্ট করুন; payment reference ও তারিখ সংরক্ষণ করুন।
- [ ] ৳২৫,০০০ মাসিক আয় একটি লক্ষ্য, নিশ্চিত বেতন বা গ্যারান্টি নয়। প্রকৃত আয় কাজের পরিমাণ ও কমিশনের ওপর নির্ভরশীল।
- [ ] কমিশন হার বা নিয়ম বদলালে কার্যকর তারিখসহ Admin approval ও audit record রাখুন।

## ৫. প্রথম জেলা চালুর ধাপ

1. একটি জেলা এবং সীমিত কয়েকটি উপজেলা দিয়ে পরীক্ষামূলক চালু করুন।
2. যাচাইকৃত সেবা-প্রদানকারী, শ্রমিক, জরুরি প্রতিষ্ঠান ও স্থানীয় প্রতিষ্ঠানের তথ্য সংগ্রহ করুন।
3. প্রতিনিধি দিয়ে কম ডিজিটাল-দক্ষ ব্যবহারকারীদের সহায়তা দিন; গ্রাহক/শ্রমিকের জন্য OTP বাধ্যতামূলক করবেন না।
4. প্রথম ৩০ দিন: সফল বুকিং, কাজ সম্পন্ন, অভিযোগ, পুনরায় কাজ, কমিশন, সহায়তা খরচ ও আয় মাপুন।
5. নিরাপত্তা, গ্রাহকসেবা ও ইউনিট-ইকোনমিক্স ঠিক না হওয়া পর্যন্ত ৬৪টি অফিসের স্থায়ী খরচ নেবেন না।

## ৬. Incident ও rollback

- গুরুতর সমস্যা হলে নতুন promotion/booking সাময়িক বন্ধ করে Admin-কে জানান।
- Vercel-এ আগের যাচাইকৃত deployment-এ rollback করুন; rollback-এর পরও database migration স্বয়ংক্রিয়ভাবে উল্টে যায় না।
- ভুল জরুরি তথ্য বা ব্যক্তিগত তথ্য প্রকাশ হলে সঙ্গে সঙ্গে entry suspend করুন, ঘটনার সময় ও পদক্ষেপ audit log-এ রাখুন।
- কোনো secret leak হলে সংশ্লিষ্ট key rotate করুন এবং logs/repository থেকে exposure তদন্ত করুন।

**নীতি:** যাচাই ছাড়া তথ্য প্রকাশ নয়, যাচাই ছাড়া কমিশন পরিশোধ নয়, এবং source commit না মিলিয়ে deployment-কে নতুন release বলা নয়।
