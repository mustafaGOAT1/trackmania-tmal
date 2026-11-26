export const SLUGS = ["", "tournament.html", "tracks.html", "campaign.html", "rules.html", "faq.html"];
export const LOCALES = [
  { code: "en", dir: "ltr", prefix: "" },
  { code: "ar", dir: "rtl", prefix: "ar/" },
];
export const PAGES = LOCALES.flatMap((loc) =>
  SLUGS.map((slug) => ({ ...loc, path: loc.prefix + slug, name: `${loc.code}/${slug || "index"}` })),
);
export const INVITE = "https://discord.gg/VKwdUszhFF";
export const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1440, height: 900 },
];
