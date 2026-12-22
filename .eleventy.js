const { readTime, excerpt } = require('./lib/text');

module.exports = function (eleventyConfig) {
  // files copied as they are
  eleventyConfig.addPassthroughCopy({ 'src/css': 'css', 'src/js': 'js', 'src/images': 'images', 'src/fonts': 'fonts' });

  // posts with "draft: true" are left out of the published site, but still show in `npm start` so you can preview them
  eleventyConfig.addPreprocessor('drafts', '*', (data) => {
    if (data.draft && process.env.ELEVENTY_RUN_MODE === 'build') return false;
  });

  // newest first
  eleventyConfig.addCollection('latest', (api) => api.getFilteredByTag('posts').reverse());
  eleventyConfig.addCollection('stories', (api) => api.getFilteredByTag('posts').filter((p) => p.data.tag === 'Stories').reverse());

  // filters (they accept a collection item or a page)
  const file = (x) => x.inputPath || x.page.inputPath;
  eleventyConfig.addFilter('readTime', (x) => readTime(file(x)));
  eleventyConfig.addFilter('excerpt', (x) => excerpt(file(x), x.data && x.data.excerpt));
  eleventyConfig.addFilter('dmy', (d) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }));
  eleventyConfig.addFilter('iso', (d) => new Date(d).toISOString().slice(0, 10));
  eleventyConfig.addFilter('limit', (arr, n) => arr.slice(0, n));

  // structured data that helps search engines connect the site to you
  eleventyConfig.addShortcode('ld', function () {
    const c = this.ctx, site = c.site, url = site.url + c.page.url;
    const person = { '@type': 'Person', name: site.author, url: site.url + '/', ...(site.sameAs.length ? { sameAs: site.sameAs } : {}) };
    let data;
    if (c.tags && c.tags.includes('posts')) {
      data = { '@context': 'https://schema.org', '@type': 'Article', headline: c.title, description: c.description,
        datePublished: new Date(c.page.date).toISOString().slice(0, 10), url, mainEntityOfPage: url, author: person };
    } else if (c.page.url === '/') {
      data = [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: site.url + '/' },
        { '@context': 'https://schema.org', ...person }];
    } else return '';
    return `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
  });

  return {
    dir: { input: 'src', output: '_site' },
    markdownTemplateEngine: false, // posts are plain Markdown, so {{ braces }} in your text are safe
    // GitHub Pages address ends in /suryababu/. With a custom domain, set PATH_PREFIX=/ 
    pathPrefix: process.env.PATH_PREFIX || '/suryababu/',
  };
};
