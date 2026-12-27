import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (path) => fs.readFileSync(new URL(path, import.meta.url), "utf8");

test("representatives can only claim jobs after Owner Admin publishes them", () => {
  const admin = read("../src/app/api/admin/labor-moderation/route.js");
  const representative = read("../src/app/api/representative/work/route.js");
  const dashboard = read("../src/app/representative/page.js");

  // New submissions stay pending until the admin explicitly publishes them.
  assert.match(representative, /assigned_rep_id:rep\.id,status:"new"/);
  assert.match(admin, /\["reviewing",\s*"cancelled"\]\.includes\(status\)/);

  // The representative queue and its atomic claim filter must use the same published state.
  assert.match(representative, /status\.eq\.reviewing/);
  assert.match(representative, /assigned_rep_id=is\.null&status=eq\.reviewing/);

  // Once assigned, only that representative can apply verified workers to the published job.
  assert.match(representative, /assigned_rep_id=eq\.\$\{rep\.id\}&status=in\.\(reviewing,workers_found\)/);
  assert.match(dashboard, /প্রকাশিত নতুন কাজ/);
});
