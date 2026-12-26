import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const source = fs.readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

function createHarness({ fetchImpl = async () => ({ ok: true, type: "basic", clone() { return this; } }), cachePut = async () => {} } = {}) {
  const listeners = {};
  const entries = new Map();
  const deleted = [];
  const cache = {
    async addAll(urls) { for (const url of urls) entries.set(url, { cached: url }); },
    async put(key, value) { await cachePut(key, value); entries.set(key, value); },
    async match(key) { return entries.get(key); },
  };
  const caches = {
    async open() { return cache; },
    async match(key) { return entries.get(key); },
    async keys() { return ["sebabondhu-shell-v1", "unrelated-cache", "sebabondhu-shell-v2"]; },
    async delete(key) { deleted.push(key); return true; },
  };
  const self = {
    location: { origin: "https://sebabondhu.test" },
    clients: { async claim() {} },
    async skipWaiting() {},
    addEventListener(name, callback) { listeners[name] = callback; },
  };
  vm.runInNewContext(source, { self, caches, URL, fetch: fetchImpl });
  return { listeners, entries, deleted, cache };
}

async function dispatchFetch(harness, request) {
  let responsePromise;
  harness.listeners.fetch({
    request,
    respondWith(promise) { responsePromise = Promise.resolve(promise); },
  });
  return responsePromise;
}

test("only the public homepage is cached after a successful navigation", async () => {
  const harness = createHarness();
  const response = await dispatchFetch(harness, {
    method: "GET",
    mode: "navigate",
    url: "https://sebabondhu.test/",
  });
  assert.equal(response.ok, true);
  assert.equal(harness.entries.has("/"), true);
});

test("authenticated and other private navigations are never cached", async () => {
  const harness = createHarness();
  await dispatchFetch(harness, {
    method: "GET",
    mode: "navigate",
    url: "https://sebabondhu.test/admin/places",
  });
  assert.equal(harness.entries.has("/admin/places"), false);
});

test("API requests are not intercepted or cached", async () => {
  const harness = createHarness();
  const response = await dispatchFetch(harness, {
    method: "GET",
    mode: "cors",
    url: "https://sebabondhu.test/api/places",
  });
  assert.equal(response, undefined);
  assert.equal(harness.entries.has("/api/places"), false);
});

test("non-GET and cross-origin requests are not intercepted", async () => {
  const harness = createHarness();
  const postResponse = await dispatchFetch(harness, {
    method: "POST",
    mode: "navigate",
    url: "https://sebabondhu.test/jobs",
  });
  const externalResponse = await dispatchFetch(harness, {
    method: "GET",
    mode: "navigate",
    url: "https://other.example/",
  });
  assert.equal(postResponse, undefined);
  assert.equal(externalResponse, undefined);
});

test("offline homepage navigation falls back to cached homepage then offline page", async () => {
  const harness = createHarness({ fetchImpl: async () => { throw new Error("offline"); } });
  harness.entries.set("/", { page: "home" });
  const response = await dispatchFetch(harness, {
    method: "GET",
    mode: "navigate",
    url: "https://sebabondhu.test/",
  });
  assert.deepEqual(response, { page: "home" });
});

test("cache storage failures do not break a successful online homepage response", async () => {
  const onlineResponse = { ok: true, type: "basic", marker: "online", clone() { return this; } };
  const harness = createHarness({
    fetchImpl: async () => onlineResponse,
    cachePut: async () => { throw new Error("quota exceeded"); },
  });
  const response = await dispatchFetch(harness, {
    method: "GET",
    mode: "navigate",
    url: "https://sebabondhu.test/",
  });
  assert.equal(response.marker, "online");
});

test("install pre-caches only the public home and offline shell", async () => {
  const harness = createHarness();
  let waitPromise;
  harness.listeners.install({ waitUntil(promise) { waitPromise = Promise.resolve(promise); } });
  await waitPromise;
  assert.equal(harness.entries.has("/"), true);
  assert.equal(harness.entries.has("/offline"), true);
  assert.equal(harness.entries.has("/admin"), false);
});

test("activation removes only older SebaBondhu shell caches", async () => {
  const harness = createHarness();
  let waitPromise;
  harness.listeners.activate({ waitUntil(promise) { waitPromise = Promise.resolve(promise); } });
  await waitPromise;
  assert.deepEqual(harness.deleted, ["sebabondhu-shell-v1"]);
});
