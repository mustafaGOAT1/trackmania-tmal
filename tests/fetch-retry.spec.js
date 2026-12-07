// Unit tests for scripts/lib/fetch-retry.mjs (no browser needed).
import { test, expect } from "@playwright/test";
import { fetchWithRetry } from "../scripts/lib/fetch-retry.mjs";

const reply = (status, headers = {}) => ({ status, ok: status < 400, headers: new Headers(headers) });

function harness(script) {
  const calls = [];
  const sleeps = [];
  let i = 0;
  const fetchImpl = async (url, init) => {
    calls.push(init);
    const step = script[Math.min(i++, script.length - 1)];
    if (step instanceof Error) throw step;
    return step;
  };
  const opts = { fetchImpl, sleep: async (ms) => sleeps.push(ms), random: () => 0.5 };
  return { calls, sleeps, opts };
}

test.describe("fetchWithRetry", () => {
  test("retries network errors and 5xx with growing delays, then succeeds", async () => {
    const h = harness([new Error("ECONNRESET"), reply(503), reply(200)]);
    const res = await fetchWithRetry("https://x.test", h.opts);
    expect(res.status).toBe(200);
    expect(h.calls).toHaveLength(3);
    expect(h.sleeps).toEqual([500, 1000]); // base 500, doubled; jitter fixed at 0
    expect(h.calls[0].signal).toBeInstanceOf(AbortSignal); // every attempt has a timeout
  });

  test("honours Retry-After on 429", async () => {
    const h = harness([reply(429, { "Retry-After": "2" }), reply(200)]);
    const res = await fetchWithRetry("https://x.test", h.opts);
    expect(res.status).toBe(200);
    expect(h.sleeps).toEqual([2000]);
  });

  test("does not retry a 404 (invite gone must fail fast)", async () => {
    const h = harness([reply(404), reply(200)]);
    const res = await fetchWithRetry("https://x.test", h.opts);
    expect(res.status).toBe(404);
    expect(h.calls).toHaveLength(1);
    expect(h.sleeps).toEqual([]);
  });

  test("gives up after the retry limit and returns the last response", async () => {
    const h = harness([reply(500)]);
    const res = await fetchWithRetry("https://x.test", { ...h.opts, retries: 2 });
    expect(res.status).toBe(500);
    expect(h.calls).toHaveLength(3);
  });

  test("rethrows the network error when every attempt fails", async () => {
    const h = harness([new Error("offline")]);
    await expect(fetchWithRetry("https://x.test", { ...h.opts, retries: 1 })).rejects.toThrow("offline");
    expect(h.calls).toHaveLength(2);
  });

  test("stops early when Retry-After exceeds the time budget", async () => {
    const h = harness([reply(429, { "Retry-After": "3600" }), reply(200)]);
    const res = await fetchWithRetry("https://x.test", h.opts);
    expect(res.status).toBe(429);
    expect(h.calls).toHaveLength(1);
  });
});
