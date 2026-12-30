import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("admin can review worker applications and accept them through the atomic database operation", () => {
  const api = read("../src/app/api/admin/labor-moderation/route.js");
  const page = read("../src/app/admin/labor/page.js");
  const migration = read("../supabase/migrations/20261227190000_atomic_labor_application_acceptance.sql");
  assert.match(api, /labor_job_applications\?select=id,job_id,worker_id,message,proposed_wage,status,created_at/);
  assert.match(api, /kind === "application" && \["accepted", "rejected"\]/);
  assert.match(api, /rpc\/accept_labor_job_application/);
  assert.match(api, /error\.code === "P0001" \? 409 : 503/);
  assert.match(api, /error\.code = data\?\.code \|\| null/);
  assert.doesNotMatch(api, /acceptedCount >= jobs\[0\]\.worker_count/);
  assert.match(migration, /for update/i);
  assert.match(migration, /if not found then/i);
  assert.match(migration, /v_accepted_count >= v_job\.worker_count/);
  assert.match(migration, /grant execute on function public\.accept_labor_job_application\(uuid\) to service_role/i);
  assert.match(page, /শ্রমিকের আবেদন যাচাই/);
  assert.match(page, /update\("application", a\.id, "accepted"\)/);
});

test("customer completion confirmation requires job code and matching phone after worker assignment", () => {
  const edge = read("../supabase/functions/labor-marketplace/index.ts");
  const page = read("../src/app/labor-jobs/track/page.js");
  assert.match(edge, /action === "confirm_job_completion"/);
  assert.match(edge, /normalizePhone\(job\.customer_phone\) !== phone/);
  assert.match(edge, /\["assigned", "in_progress"\]\.includes\(job\.status\)/);
  assert.match(edge, /status: "completed", customer_confirmed_completion: true/);
  assert.match(page, /কাজ সম্পন্ন হয়েছে — নিশ্চিত করুন/);
});


test("representative job creation rejects invalid expected work duration", () => {
  const api = read("../src/app/api/representative/work/route.js");
  assert.match(api, /expected_days!==null&&\(!Number\.isFinite\(expected_days\)\|\|expected_days<=0\|\|expected_days>365\)/);
});


test("anonymous customer completion secret is stored hashed and never exposed to providers", () => {
  const edge = read("../supabase/functions/create-booking/index.ts");
  const providerApi = read("../src/app/api/providers/bookings/route.js");
  const completionApi = read("../src/app/api/customer/confirm-completion/route.js");
  const feedbackApi = read("../src/app/api/booking-feedback/route.js");
  assert.match(edge, /crypto\.getRandomValues\(random\)/);
  assert.match(edge, /token_hash: tokenHash/);
  assert.match(edge, /confirmation_code: confirmationCode/);
  assert.match(completionApi, /body\.confirmation_code/);
  assert.match(completionApi, /createHash\("sha256"\)/);
  assert.match(feedbackApi, /body\.confirmation_code/);
  assert.doesNotMatch(providerApi, /confirmation_code|booking_completion_tokens|token_hash/);
});

