import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("admin can review representative worker applications and assign the requested worker count", () => {
  const api = read("../src/app/api/admin/labor-moderation/route.js");
  const page = read("../src/app/admin/labor/page.js");
  assert.match(api, /labor_job_applications\?select=id,job_id,worker_id,message,proposed_wage,status,created_at/);
  assert.match(api, /kind === "application" && \["accepted", "rejected"\]/);
  assert.match(api, /verification_status=eq\.verified&is_active=eq\.true/);
  assert.match(api, /acceptedCount >= jobs\[0\]\.worker_count/);
  assert.match(api, /status: nextJobStatus/);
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
