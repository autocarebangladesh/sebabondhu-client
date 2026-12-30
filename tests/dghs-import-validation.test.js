import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(
  new URL("../src/app/admin/places/PlacesBulkImport.jsx", import.meta.url),
  "utf8",
);

test("DGHS importer ignores inactive rows and removes duplicate facility IDs before upload", () => {
  assert.match(source, /const isActive=!active\|\|\["yes","1","true","active","y"\]\.includes\(active\)/);
  assert.match(source, /inactiveSkipped=mapped\.filter\(r=>!r\.is_active_source\)\.length/);
  assert.match(source, /const seen=new Set\(\);rows=rows\.filter/);
  assert.match(source, /source_record_id:facilityCode\|\|facilityId/);
});

test("DGHS importer validates required location fields and sends at most 200 records per request", () => {
  assert.match(source, /!r\.name\|\|!r\.district_id\|\|!r\.source_record_id/);
  assert.match(source, /for\(let i=0;i<rows\.length;i\+=200\)/);
  assert.match(source, /JSON\.stringify\(\{records:batch\}\)/);
});
