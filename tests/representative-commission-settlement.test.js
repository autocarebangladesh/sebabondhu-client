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
