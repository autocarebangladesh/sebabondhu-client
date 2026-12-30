# সেবাবন্ধু — Vercel Environment Variables

## Connected Vercel projects

The GitHub Vercel integration currently reports two projects connected to this repository:

- `sebabondhu-client`
- `sebabondhu-client-fnit`

The previously identified production domain is `https://sebabondhu-client-fnit.vercel.app/`. Do not assume the two projects have identical environment variables or production aliases. Before changing settings, confirm the exact project that owns the intended production domain in the Vercel dashboard. Never remove a working production variable based only on a project-name assumption.

## Supabase server key

| Variable | ব্যবহার |
| --- | --- |
| `SUPABASE_SECRET_KEY` | নতুন Supabase secret key; server-side API-তে অগ্রাধিকার পায় |
| `SUPABASE_SERVICE_ROLE_KEY` | পুরোনো service-role key; backward compatibility fallback |

- নতুন setup-এ `SUPABASE_SECRET_KEY` ব্যবহার করুন।
- পুরোনো key fallback হিসেবে থাকতে পারে; দুইটি variable-এ ভিন্ন Supabase project-এর key দেবেন না।
- Key কেবল server-side Environment Variable হবে। কখনো `NEXT_PUBLIC_` prefix দেবেন না, GitHub-এ commit করবেন না, browser/client code-এ ব্যবহার করবেন না বা screenshot/chat-এ প্রকাশ করবেন না।
- Preview test-এর জন্য Vercel-এ **Preview** target নির্বাচন করুন। Preview variable যোগ বা পরিবর্তনের পর নতুন Preview deployment তৈরি করুন।
- Production target-এর variable পরিবর্তন করবেন না, যতক্ষণ না নির্দিষ্ট production project, target environment এবং rollback পরিকল্পনা যাচাই করা হয়েছে।

## পুরোনো Event/Community API

কিছু Event/Community পেজ `NEXT_PUBLIC_API_URL` থেকে আলাদা API server ব্যবহার করে। এই repository-তে সংশ্লিষ্ট Event API routes নেই। সেই feature চালু রাখতে হলে সংশ্লিষ্ট API server-এর সঠিক base URL Preview ও Production-এ আলাদাভাবে দিতে হবে। API server ও তার endpoint যাচাই না করে কোনো URL অনুমান করে বসাবেন না।

## যাচাই

1. Vercel dashboard-এ project-এর নাম, Git repository এবং production domain মিলিয়ে নিন।
2. সংশ্লিষ্ট project-এর Preview Environment Variables-এ `SUPABASE_SECRET_KEY` অথবা পুরোনো `SUPABASE_SERVICE_ROLE_KEY` আছে কি না যাচাই করুন।
3. Preview deployment তৈরি করে public page, Admin login, শ্রমিক নিবন্ধন, প্রতিনিধি access এবং emergency directory পরীক্ষা করুন।
4. Production variable পরিবর্তনের আগে backup/rollback পরিকল্পনা রাখুন।
5. Server logs-এ secret value প্রকাশ পাচ্ছে কি না পরীক্ষা করুন; key value log করবেন না।

**সতর্কতা:** Supabase secret/service-role key RLS bypass করতে পারে। API-তে owner/representative authorization এবং user input validation অক্ষুণ্ণ রাখতে হবে।
