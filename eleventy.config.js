import { EleventyHtmlBasePlugin } from "@11ty/eleventy";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Short content hash of a file in src/assets, used as ?v= so browsers fetch new CSS/JS
// right after a deploy instead of reusing GitHub Pages' cached copy (max-age 10 min).
export const assetHash = (path) =>
  createHash("sha256").update(readFileSync(new URL(`./src/assets/${path}`, import.meta.url))).digest("hex").slice(0, 10);

// JSON for <script type="application/ld+json">. Escapes <, > and & so a string
// containing "</script>" can never close the tag early (defence against injected markup).
export const jsonld = (value) =>
  JSON.stringify(value).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");

const FONTS = {
  "node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-italic.woff2": "assets/fonts/montserrat-italic.woff2",
  "node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2": "assets/fonts/montserrat.woff2",
};

export default function (eleventyConfig) {
  // Rewrites root-relative URLs ("/assets/...") to include pathPrefix on GitHub Pages.
  eleventyConfig.addPlugin(EleventyHtmlBasePlugin);

  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy(FONTS);

  // Long date in the page language, e.g. "26 November 2026" / "26 نوفمبر 2026".
  eleventyConfig.addFilter("dateLong", (value, lang) =>
    new Intl.DateTimeFormat(lang === "ar" ? "ar-u-nu-latn" : "en-GB", { dateStyle: "long", timeZone: "UTC" }).format(new Date(value)),
  );
  eleventyConfig.addFilter("assetHash", assetHash);
  eleventyConfig.addFilter("jsonld", jsonld);
  eleventyConfig.addFilter("isoDate", (value) => new Date(value).toISOString().slice(0, 10));
  // Numbers in the page language (Western digits in both languages, the common choice online).
  eleventyConfig.addFilter("num", (value, lang) => new Intl.NumberFormat(lang === "ar" ? "ar-u-nu-latn" : "en").format(value));
  // schema.org FAQPage from the FAQ groups in src/_data/i18n/*.json
  eleventyConfig.addFilter("faqSchema", (groups, lang) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: groups.flatMap((g) =>
      g.items.map((item) => ({ "@type": "Question", name: item.q, acceptedAnswer: { "@type": "Answer", text: item.a } })),
    ),
  }));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    // Project site lives at https://mustafagoat1.github.io/trackmania-tmal/
    pathPrefix: process.env.PATH_PREFIX ?? "/trackmania-tmal/",
    templateFormats: ["njk"],
    htmlTemplateEngine: "njk",
  };
}
