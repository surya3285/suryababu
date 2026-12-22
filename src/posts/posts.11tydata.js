// Applies to every post in src/posts/ so each .md file only needs title, date and tag.
const { excerpt } = require('../../lib/text');

module.exports = {
  layout: 'post.njk',
  tags: ['posts'],
  progress: true,
  permalink: (d) => `/writing/${d.page.fileSlug}/`,
  eleventyComputed: {
    pageTitle: (d) => `${d.title} | ${d.site.name}`,
    description: (d) => excerpt(d.page.inputPath, d.excerpt),
    bodyClass: (d) => (d.tag === 'Stories' ? 'is-story' : ''),
  },
};
