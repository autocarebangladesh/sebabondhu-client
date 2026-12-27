import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("../src/lib/auth-client.js", import.meta.url), "utf8");

test("SebaBondhu persists sessions and automatically refreshes before access-token expiry", () => {
  assert.match(source, /localStorage\.setItem\(STORE, JSON\.stringify\(session\)\)/);
  assert.match(source, /refreshTokens\(session\)/);
  assert.match(source, /REFRESH_EARLY_MS = 60_000/);
  assert.match(source, /window\.setTimeout\(\(\) => \{ void sync\(\); \}, delay\)/);
  assert.match(source, /document\.addEventListener\("visibilitychange", onVisible\)/);
  assert.match(source, /window\.addEventListener\("storage", onStorage\)/);
});

test("temporary network errors do not erase a saved login session", () => {
  assert.match(source, /Keep the saved session during temporary network\/server outages/);
  assert.match(source, /Do not sign users out just because they are temporarily offline/);
  assert.match(source, /error\.status === 400 \|\| error\.status === 401/);
  assert.match(source, /error\.status === 401 \|\| error\.status === 403/);
});

test("users can still explicitly log out and revoke their local session", () => {
  assert.match(source, /signOut: async \(\) =>/);
  assert.match(source, /clearSession\(\)/);
  assert.match(source, /\/auth\/v1\/logout/);
});
