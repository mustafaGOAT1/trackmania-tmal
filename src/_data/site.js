// Single source of truth for site-wide values. Change the Discord invite HERE only.
export default {
  name: "TrackMania Arab League",
  short: "TMAL",
  url: "https://mustafagoat1.github.io/trackmania-tmal",
  repo: "https://github.com/mustafagoat1/trackmania-tmal",

  // Permanent invite (expires: never). scripts/check-invite.mjs fails CI if it stops working.
  discordInvite: "https://discord.gg/VKwdUszhFF",
  discordInviteCode: "VKwdUszhFF",

  race: {
    // Saturday race. The start is "2 hours after Cup of the Day ends", so it moves a little week to week.
    // If you fix a start time, set it here in UTC ("HH:MM", e.g. "19:00"). The site then shows the
    // local start time, a countdown and an "Add to calendar" file. Leave null to show the rule instead.
    // "paused" hides the next-race strip and shows a Paused status. Set to "active" when races return.
    status: "paused",
    startUtc: null,
    durationMinutes: 120,
  },

  buildTime: new Date().toISOString(),
  year: new Date().getUTCFullYear(),
};
