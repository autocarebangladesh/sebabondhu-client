# সেবাবন্ধু — Vercel Environment Variables

এই নথি Vercel-এর **সঠিক `sebabondhu-client` project**-এর জন্য। `sebabondhu-client-fnit`-এ ভুল করে variable বসাবেন না।

## Supabase server key

| Variable | ব্যবহার |
| --- | --- |
| `SUPABASE_SECRET_KEY` | নতুন Supabase secret key; server-side API-তে অগ্রাধিকার পায় |
| `SUPABASE_SERVICE_ROLE_KEY` | পুরোনো service-role key; backward compatibility fallback |

- নতুন setup-এ `SUPABASE_SECRET_KEY` ব্যবহার করুন।
- পুরোনো key fallback হিসেবে থাকতে পারে; দুইটি variable-এ ভিন্ন Supabase project-এর key দেবেন না।
- Key কেবল server-side Environment Variable হবে। কখনো `NEXT_PUBLIC_` prefix দেবেন না, GitHub-এ commit করবেন না, browser/client code-এ ব্যবহার করবেন না বা screenshot/chat-এ প্রকাশ করবেন না।
- Preview test-এর জন্য Vercel-এ **Preview** target নির্বাচন করুন। Preview variable যোগ বা পরিবর্তনের পর নতুন Preview deployment তৈরি করুন।
- Production target-এর variable পরিবর্তন করবেন না, যতক্ষণ না আলাদা Production release অনুমোদিত ও প্রস্তুত।

## পুরোনো Event/Community API

কিছু Event/Community পেজ `NEXT_PUBLIC_API_URL` থেকে আলাদা API server ব্যবহার করে। এই repository-তে সংশ্লিষ্ট Event API routes নেই। সেই feature চালু রাখতে হলে সংশ্লিষ্ট API server-এর সঠিক base URL Preview ও Production-এ আলাদাভাবে দিতে হবে। API server ও তার endpoint যাচাই না করে কোনো URL অনুমান করে বসাবেন না।

## যাচাই

1. Vercel project-এর নাম ও Git repository মিলিয়ে নিন।
2. Preview Environment Variables-এ `SUPABASE_SECRET_KEY` আছে কি না নিশ্চিত করুন।
3. নতুন Preview deployment তৈরি করুন।
4. Preview-তে public page, Admin login, শ্রমিক যাচাই, প্রতিনিধি access এবং emergency directory পরীক্ষা করুন।
5. Server logs-এ secret value প্রকাশ পাচ্ছে কি না পরীক্ষা করুন; key value log করবেন না।

**সতর্কতা:** Supabase secret/service-role key RLS bypass করতে পারে। API-তে owner/representative authorization এবং user input validation অক্ষুণ্ণ রাখতে হবে।
