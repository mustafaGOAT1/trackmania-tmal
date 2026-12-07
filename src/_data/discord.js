// Real member counts from Discord's public invite endpoint, fetched at build time.
// No token needed. On any failure the site simply hides the numbers (never shows made-up ones).
import site from "./site.js";
import { fetchWithRetry } from "../../scripts/lib/fetch-retry.mjs";

export default async function () {
  if (process.env.SKIP_DISCORD_FETCH) return { ok: false, reason: "skipped" };
  const url = `https://discord.com/api/v10/invites/${site.discordInviteCode}?with_counts=true`;
  try {
    const res = await fetchWithRetry(url, {
      init: { headers: { "User-Agent": "TMAL-site-build (https://github.com/mustafagoat1/trackmania-tmal)" } },
      // Counts are optional (hidden on failure), so local builds give up quickly; CI tries harder.
      retries: process.env.CI ? 3 : 1,
      log: (m) => console.warn(`[discord] ${m}`),
    });
    const body = await res.json();
    if (!res.ok || typeof body.approximate_member_count !== "number") {
      console.warn(`[discord] invite lookup failed: ${res.status} ${body.message ?? ""}`);
      return { ok: false, reason: body.message ?? `HTTP ${res.status}` };
    }
    return {
      ok: true,
      members: body.approximate_member_count,
      online: body.approximate_presence_count,
      fetchedAt: new Date().toISOString(),
    };
  } catch (err) {
    console.warn(`[discord] fetch error: ${err.message}`);
    return { ok: false, reason: err.message };
  }
}
