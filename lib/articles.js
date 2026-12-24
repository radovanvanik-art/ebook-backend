'use strict';
/**
 * Články blogu (/blogy/<slug>), zatiaľ len po slovensky.
 *
 * Nový článok = nový súbor content/blogy/<slug>.html. Na začiatku má v komentári údaje vo formáte JSON,
 * potom text. Časť medzi <!--faq--> a <!--/faq--> ide aj do štruktúrovaných dát pre vyhľadávače,
 * <!--sources adresa | názov --> sa vypíše ako zoznam zdrojov. Výpis na /blogy a sitemap sa doplnia samy.
 */

const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');
const { SITE_ORIGIN } = require('./site-origin');

const DIR = path.join(__dirname, '..', 'content', 'blogy');

const BOOKS = {
  'dedicstvo': 'Zdedený byt',
  'exekucia': 'Exekúcia na dverách',
  'rozvod': 'Rozvod a predaj majetku',
  'prvy-byt': 'Váš prvý byt',
  'retazovy-obchod': 'Reťazový obchod'
};

const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
const jsonLd = data => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;
const plain = $el => $el.text().replace(/\s+/g, ' ').trim();
const skDate = iso => iso.split('-').reverse().map(Number).join('. ');

function parse(file) {
  const raw = fs.readFileSync(path.join(DIR, file), 'utf8');
  const head = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->/);
  if (!head) throw new Error(`${file}: chýbajú údaje článku`);
  // Číslo sa nesmie na konci riadka odtrhnúť od jednotky ani od svojich tisícok.
  let body = raw.slice(head[0].length).replace(/(\d) (?=€|%|\d{3}(?!\d))/g, '$1\u00a0');

  const sources = [];
  body = body.replace(/<!--sources\s*([\s\S]*?)-->/, (_, list) => {
    list.trim().split('\n').forEach(line => {
      const [url, label] = line.split(' | ');
      sources.push({ url: url.trim(), label: label.trim() });
    });
    return '';
  });

  const faq = [];
  const faqHtml = (body.match(/<!--faq-->([\s\S]*?)<!--\/faq-->/) || [])[1];
  if (faqHtml) {
    const $ = cheerio.load(faqHtml, null, false);
    $('h3').each((_, el) => faq.push({ q: plain($(el)), a: plain($(el).nextUntil('h3')) }));
  }

  const words = plain(cheerio.load(body, null, false).root()).split(' ').length;
  const slug = path.basename(file, '.html');
  return { ...JSON.parse(head[1]), slug, path: `/blogy/${slug}`, body: body.trim(), sources, faq, minutes: Math.max(1, Math.round(words / 200)) };
}

const articles = fs.readdirSync(DIR).filter(f => f.endsWith('.html')).map(parse)
  .sort((a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title, 'sk'));
const bySlug = new Map(articles.map(a => [a.slug, a]));

function schema(a) {
  const url = SITE_ORIGIN + a.path;
  const person = { '@type': 'Person', name: 'Radovan Vaník', jobTitle: 'Realitný maklér', url: `${SITE_ORIGIN}/o-mne` };
  const graph = [
    {
      '@type': 'BlogPosting', headline: a.title, description: a.description, inLanguage: 'sk', url, mainEntityOfPage: url,
      image: `${SITE_ORIGIN}/og-image.jpg`, datePublished: a.published, dateModified: a.updated || a.published,
      articleSection: a.category, author: person, publisher: person
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [['Domov', '/'], ['Blog', '/blogy'], [a.title, a.path]]
        .map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE_ORIGIN + p }))
    }
  ];
  if (a.faq.length) {
    graph.push({
      '@type': 'FAQPage',
      mainEntity: a.faq.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
    });
  }
  return jsonLd({ '@context': 'https://schema.org', '@graph': graph });
}

function articlePage(a) {
  const url = SITE_ORIGIN + a.path;
  const related = (a.related || []).map(s => bySlug.get(s)).filter(Boolean);
  const cta = a.book
    ? `<h2>E-kniha zadarmo: ${esc(BOOKS[a.book])}</h2><p>Podrobnejší postup, kontrolné zoznamy a najčastejšie chyby v jednom PDF.</p><a class="art-btn" href="/${a.book}">Stiahnuť e-knihu</a>`
    : '<h2>Zistite, akú hodnotu má váš byt</h2><p>Vyplníte pár údajov a ozvem sa vám do 24 hodín.</p><a class="art-btn" href="/ocenenie-bytu">Oceniť nehnuteľnosť zadarmo</a>';

  return `<!DOCTYPE html>
<html lang="sk">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(a.seoTitle)}</title>
<meta name="description" content="${esc(a.description)}">
<meta name="author" content="Radovan Vaník">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="article">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(a.title)}">
<meta property="og:description" content="${esc(a.description)}">
<meta property="og:image" content="${SITE_ORIGIN}/og-image.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:locale" content="sk_SK">
<meta property="article:published_time" content="${a.published}">
<meta name="twitter:card" content="summary_large_image">
${schema(a)}
<script>
window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', 'G-X4R17WCR42');
window.addEventListener('load', function () { var s = document.createElement('script'); s.src = 'https://www.googletagmanager.com/gtag/js?id=G-X4R17WCR42'; s.async = true; document.head.appendChild(s); });
</script>
</head>
<body class="art-page">
<main>
<header class="art-head">
  <div class="art-wrap">
    <nav class="art-crumbs" aria-label="Omrvinky"><a href="/">Domov</a><span aria-hidden="true">›</span><a href="/blogy">Blog</a><span aria-hidden="true">›</span><span>${esc(a.category)}</span></nav>
    <h1>${esc(a.title)}</h1>
    <p class="art-meta"><a href="/o-mne">Radovan Vaník</a>, realitný maklér · <time datetime="${a.published}">${skDate(a.published)}</time> · ${a.minutes} min čítania</p>
  </div>
</header>
<article class="art-body">
  <div class="art-wrap">
${a.body}
<p class="art-note">Článok je všeobecná informácia, nie právne ani daňové poradenstvo. Svoj prípad si overte u advokáta alebo daňového poradcu.</p>
<aside class="art-cta">${cta}<p class="art-tel">Radšej sa opýtate? <a href="tel:+421948310950">+421 948 310 950</a></p></aside>
${a.sources.length ? `<section class="art-sources"><h2>Zdroje</h2><ul>${a.sources.map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a></li>`).join('')}</ul></section>` : ''}
${related.length ? `<nav class="art-related" aria-label="Súvisiace články"><h2>Prečítajte si aj</h2>${related.map(r => `<a href="${r.path}"><span>${esc(r.category)}</span>${esc(r.title)}</a>`).join('')}</nav>` : ''}
  </div>
</article>
</main>
</body>
</html>`;
}

/** Karty článkov do výpisu na /blogy; vzhľad je rovnaký ako pri kartách e-kníh. */
function articleCards() {
  return `<section class="art-list" aria-labelledby="art-list-title"><h2 id="art-list-title">Články</h2><div class="blog-grid">${articles.map(a => `
<a href="${a.path}" class="blog-card" data-category="${esc(a.filter)}"><div class="card-body"><span class="card-category">${esc(a.category)}</span><h3 class="card-title">${esc(a.title)}</h3><p class="card-excerpt">${esc(a.description)}</p><div class="card-footer"><div class="card-meta"><span>${a.minutes} min čítania</span></div><span class="card-read-more">Čítať článok →</span></div></div></a>`).join('')}</div></section>`;
}

/** Odkaz na článok k téme e-knihy, aby sa k článkom dalo dostať aj mimo blogu. */
function articleForBook(book) {
  const a = articles.find(x => x.book === book);
  return a ? `<div class="art-teaser"><a href="${a.path}"><span>Článok na blogu</span>${esc(a.title)} →</a></div>` : '';
}

module.exports = { articles, bySlug, articlePage, articleCards, articleForBook };
