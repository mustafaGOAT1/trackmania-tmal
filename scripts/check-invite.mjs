// Fails (exit 1) if the Discord invite in src/_data/site.js no longer resolves.
// Runs daily in CI so an expired invite is caught before visitors hit it.
import site from "../src/_data/site.js";

const url = `https://discord.com/api/v10/invites/${site.discordInviteCode}?with_counts=true`;
const res = await fetch(url, { headers: { "User-Agent": "TMAL-site-check (https://github.com/mustafagoat1/trackmania-tmal)" } });
const body = await res.json().catch(() => ({}));
if (!res.ok || !body.guild) {
  console.error(`Invite ${site.discordInviteCode} is NOT valid: HTTP ${res.status} ${body.message ?? ""}`);
  process.exit(1);
}
const expires = body.expires_at ? `expires ${body.expires_at}` : "never expires";
console.log(`Invite OK: "${body.guild.name}", ${body.approximate_member_count} members, ${expires}`);
if (body.expires_at) { console.error("Invite has an expiry date. Create a permanent invite."); process.exit(1); }
