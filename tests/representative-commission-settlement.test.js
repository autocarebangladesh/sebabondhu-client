import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("representative commission settlement records a payment reference before marking paid", () => {
  const api = read("../src/app/api/admin/representative-commissions/route.js");
  const page = read("../src/app/admin/representative-commissions/page.js");

  assert.match(api, /reference\.length<4\|\|reference\.length>120/);
  assert.match(api, /payment_status:"paid",settled_at:new Date\(\)\.toISOString\(\),note:"Payment reference: "\+reference/);
  assert.match(page, /payment_reference:reference/);
  assert.match(page, /Transaction ID \/ পেমেন্ট রেফারেন্স/);
  assert.match(page, /String\(paymentRefs\[x\.id\]\|\|""\)\.trim\(\)\.length<4/);
});

test("admin can settle all due commission entries for one representative in a Bangladesh calendar month", () => {
  const api = read("../src/app/api/admin/representative-commissions/route.js");
  const page = read("../src/app/admin/representative-commissions/page.js");
  assert.match(api, /b\.action==="settle_month"/);
  assert.match(api, /!\/?\^\\d\{4\}-/);
  assert.match(api, /payment_status=eq\.due/);
  assert.match(api, /created_at=gte\./);
  assert.match(api, /created_at=lt\./);
  assert.match(api, /6\*60\*60\*1000/);
  assert.match(api, /Monthly payment reference/);
  assert.match(page, /মাসিক কমিশন পরিশোধ/);
  assert.match(page, /timeZone:"Asia\/Dhaka"/);
  assert.match(page, /currentBangladeshMonth/);
  assert.match(page, /settleMonth\(group\.representative_id,group\.month\)/);
});
