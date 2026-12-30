import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("new shop listings are published immediately without admin approval", () => {
  const api = read("../src/app/api/shops/route.js");
  assert.match(api, /verification_status:"approved",is_active:true/);
  assert.match(api, /দোকানের তথ্য প্রকাশ হয়েছে। এখনই সেবাবন্ধুর দোকান তালিকায় দেখা যাবে।/);
  assert.match(api, /verification_status=eq\.approved&is_active=eq\.true/);
});

test("shop registration validates district and contact details before insertion", () => {
  const api = read("../src/app/api/shops/route.js");
  assert.match(api, /!\/\^01\\d\{9\}\$\//);
  assert.match(api, /districts\?id=eq\.\+district_id/);
  assert.match(api, /local_shops\?contact_phone=eq\./);
  assert.match(api, /status:400/);
});
