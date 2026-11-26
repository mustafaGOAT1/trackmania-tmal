import { EleventyHtmlBasePlugin } from "@11ty/eleventy";

const FONTS = {
  "node_modules/@fontsource-variable/orbitron/files/orbitron-latin-wght-normal.woff2": "assets/fonts/orbitron.woff2",
  "node_modules/@fontsource-variable/montserrat/files/montserrat-latin-wght-normal.woff2": "assets/fonts/montserrat.woff2",
  "node_modules/@fontsource-variable/noto-kufi-arabic/files/noto-kufi-arabic-arabic-wght-normal.woff2": "assets/fonts/noto-kufi-arabic.woff2",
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
