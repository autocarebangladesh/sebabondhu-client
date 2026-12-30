import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(
  new URL("../src/app/api/places/submit/route.js", import.meta.url),
  "utf8",
);

test("public place phone numbers are checked for explicit consent without stripping digits", () => {
  assert.ok(source.includes(String.raw`replace(/[^+\d]/g`));
  assert.ok(source.includes("!publicContactConsent"));
  assert.ok(source.includes("public_contact_consent:publicContactConsent"));
  assert.ok(!source.includes(String.raw`replace(/[^+\\d]/g`));
});
