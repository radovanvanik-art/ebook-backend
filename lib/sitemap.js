'use strict';
const { SITE_ORIGIN } = require('./site-origin');

const LANGS = [['sk', ''], ['en', '/en'], ['uk', '/ua'], ['de', '/de']];

/** Mapa stránok: každá podstránka vo všetkých jazykoch s hreflang, články len po slovensky. */
function sitemapXml(pages, articles) {
  const urls = [];
  pages.forEach(page => {
    const href = prefix => SITE_ORIGIN + (page === '/' ? prefix || '/' : prefix + page);
    const alternates = [...LANGS, ['x-default', '']]
      .map(([lang, prefix]) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${href(prefix)}"/>`).join('');
    LANGS.forEach(([, prefix]) => urls.push(`<url><loc>${href(prefix)}</loc>${alternates}</url>`));
  });
  articles.forEach(a => urls.push(`<url><loc>${SITE_ORIGIN + a.path}</loc><lastmod>${a.updated || a.published}</lastmod></url>`));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

module.exports = { sitemapXml };
