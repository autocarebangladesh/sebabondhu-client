import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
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

test("trusted client IP uses Vercel edge header, not spoofable forwarding headers", async () => {
  const { trustedClientIp } = await import("../src/lib/public-rate-limit.js");
  const request = new Request("https://example.test", {
    headers: {
      "x-real-ip": "203.0.113.25",
      "x-forwarded-for": "198.51.100.99",
      "cf-connecting-ip": "192.0.2.99",
    },
  });
  assert.equal(trustedClientIp(request), "203.0.113.25");
});

test("trusted client IP fails closed when Vercel edge IP is absent", async () => {
  const { trustedClientIp } = await import("../src/lib/public-rate-limit.js");
  const request = new Request("https://example.test", {
    headers: { "x-forwarded-for": "198.51.100.99", "cf-connecting-ip": "192.0.2.99" },
  });
  assert.equal(trustedClientIp(request), "unknown");
});

test("labor marketplace Edge Function ignores spoofable forwarding headers", () => {
  const edge = fs.readFileSync(
    new URL("../supabase/functions/labor-marketplace/index.ts", import.meta.url),
    "utf8",
  );
  assert.match(edge, /req\.headers\.get\("x-real-ip"\)\?\.trim\(\)\s*\|\|\s*"unknown"/);
  assert.doesNotMatch(edge, /cf-connecting-ip|x-forwarded-for/);
});

test("create-booking Edge Function ignores spoofable forwarding headers", () => {
  const edge = fs.readFileSync(
    new URL("../supabase/functions/create-booking/index.ts", import.meta.url),
    "utf8",
  );
  assert.match(edge, /req\\.headers\\.get\\("x-real-ip"\\)\\?\\.trim\\(\\)\\s*\\|\\|\\s*"unknown"/);
  assert.doesNotMatch(edge, /cf-connecting-ip|x-forwarded-for/);
});
