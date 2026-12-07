// fetch() with a per-attempt timeout and retries with exponential backoff.
// Retries only what can succeed on a second try: network errors, timeouts, HTTP 429 and 5xx.
// Anything else (200, 404 "Unknown Invite", 401...) is returned at once, so real failures stay fast.
// A 429 honours Retry-After; if that wait would blow the total budget, the 429 is returned instead.

const sleepReal = (ms) => new Promise((r) => setTimeout(r, ms));
export const isRetryable = (status) => status === 429 || status >= 500;

export async function fetchWithRetry(url, {
  init = {},
  retries = 3,          // extra attempts after the first
  timeoutMs = 8000,     // per attempt
  baseDelayMs = 500,    // 500, 1000, 2000 ...
  maxDelayMs = 8000,
  budgetMs = 30000,     // total time we are willing to spend waiting between attempts
  fetchImpl = fetch,
  sleep = sleepReal,
  random = Math.random,
  log = () => {},
} = {}) {
  let waited = 0;
  for (let attempt = 0; ; attempt++) {
    let res, err;
    try {
      res = await fetchImpl(url, { ...init, signal: AbortSignal.timeout(timeoutMs) });
      if (!isRetryable(res.status)) return res;
    } catch (e) {
      err = e;
    }
    if (attempt >= retries) {
      if (res) return res;
      throw err;
    }

    const header = res?.headers?.get?.("retry-after");
    const retryAfter = header == null || header.trim() === "" ? NaN : Number(header);
    const delay = Number.isFinite(retryAfter) && retryAfter >= 0
      ? retryAfter * 1000
      : Math.min(maxDelayMs, baseDelayMs * 2 ** attempt) * (0.75 + random() * 0.5); // +-25% jitter
    if (waited + delay > budgetMs) {
      if (res) return res;
      throw err;
    }
    log(`attempt ${attempt + 1} failed (${res ? `HTTP ${res.status}` : err.message}); retrying in ${Math.round(delay)} ms`);
    waited += delay;
    await sleep(delay);
  }
}
