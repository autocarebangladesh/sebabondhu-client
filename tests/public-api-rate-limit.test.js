import test from "node:test";
import assert from "node:assert/strict";
import { publicRateLimitHash } from "../src/lib/public-rate-limit.js";

test("public rate-limit hash is deterministic", () => {
  assert.equal(publicRateLimitHash("shops", "127.0.0.1", "01700000000"), publicRateLimitHash("shops", "127.0.0.1", "01700000000"));
});

test("public rate-limit hash separates endpoint scopes", () => {
  assert.notEqual(publicRateLimitHash("shops", "127.0.0.1"), publicRateLimitHash("emergency", "127.0.0.1"));
});

test("public rate-limit hash does not expose phone or IP", () => {
  const value = publicRateLimitHash("shops", "127.0.0.1", "01700000000");
  assert.match(value, /^[0-9a-f]{64}$/);
  assert.ok(!value.includes("01700000000"));
  assert.ok(!value.includes("127.0.0.1"));
});
