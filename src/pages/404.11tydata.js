// The 404 page is English-first with an Arabic line, so it uses the English locale object.
export default {
  eleventyComputed: {
    loc: (data) => data.locales[0],
    title: (data) => data.i18n.en.notFound.title,
    description: (data) => data.i18n.en.notFound.description,
  },
};
