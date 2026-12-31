'use strict';
/**
 * Server-side lokalizácia statických HTML stránok pre jazykové URL (/en, /ua, /de).
 *
 * Každá stránka má inline <script> blok s `const TRANSLATIONS = {...}` (sk/en/ua/de)
 * a elementy s `data-i18n="kluc"`. Klientský JS (setLang) robí presne tento istý
 * swap v prehliadači pri kliknutí na prepínač jazykov. Tento modul robí to isté
 * na serveri, aby crawler (a prvá návšteva bez JS) videl reálny preložený obsah
 * priamo v HTML, nie až po vykonaní JS.
 */

const cheerio = require('cheerio');
const { asset } = require('./asset');
const { renderChrome } = require('./site-chrome');
const { applyPageMeta } = require('./page-meta');
const { SITE_ORIGIN } = require('./site-origin');
const { withIcons, iconizeDom } = require('./icons');

// Interný URL segment -> skutočný jazykový kód (hreflang / <html lang>).
// "ua" sa historicky používa ako interný kľúč/URL segment (flag = Ukrajina),
// ale správny ISO 639-1 kód pre ukrajinčinu v hreflang je "uk".
const LANG_SEGMENTS = {
  en: { htmlLang: 'en', hreflang: 'en' },
  ua: { htmlLang: 'uk', hreflang: 'uk' },
  de: { htmlLang: 'de', hreflang: 'de' }
};

function extractTranslations(html) {
  const marker = 'const TRANSLATIONS = {';
  const startIdx = html.indexOf(marker);
  if (startIdx === -1) return null;

  const rest = html.slice(startIdx);
  const lines = rest.split('\n');
  const objLines = [];
  let found = false;
  for (const line of lines) {
    objLines.push(line);
    if (line.trim() === '};') {
      found = true;
      break;
    }
  }
  if (!found) return null;

  const src = objLines.join('\n').replace(/^const TRANSLATIONS = /, '');
  try {
    // eslint-disable-next-line no-new-func
    const build = new Function('return (' + src.replace(/;\s*$/, '') + ')');
    return build();
  } catch (err) {
    console.error('[i18n-render] TRANSLATIONS parse failed:', err.message);
    return null;
  }
}

/**
 * Pridá <link rel="alternate" hreflang="..."> + canonical do <head>, pre VŠETKY
 * jazykové varianty danej stránky (vrátane default sk verzie bez prefixu).
 * urlLangSegment = null pre sk (default, bez prefixu), inak 'en' | 'ua' | 'de'.
 */
function injectHreflang($, canonicalPath, urlLangSegment) {
  $('head link[rel="alternate"][hreflang]').remove();
  $('head link[rel="canonical"]').remove();

  const path = canonicalPath === '/' ? '/' : canonicalPath;
  const variants = [
    { hreflang: 'sk', href: SITE_ORIGIN + path },
    { hreflang: 'en', href: SITE_ORIGIN + '/en' + (path === '/' ? '' : path) },
    { hreflang: 'uk', href: SITE_ORIGIN + '/ua' + (path === '/' ? '' : path) },
    { hreflang: 'de', href: SITE_ORIGIN + '/de' + (path === '/' ? '' : path) },
    { hreflang: 'x-default', href: SITE_ORIGIN + path }
  ];

  let tags = '';
  variants.forEach(v => {
    tags += `<link rel="alternate" hreflang="${v.hreflang}" href="${v.href}" />\n`;
  });

  const canonicalHref = urlLangSegment
    ? SITE_ORIGIN + '/' + urlLangSegment + (path === '/' ? '' : path)
    : SITE_ORIGIN + path;
  tags += `<link rel="canonical" href="${canonicalHref}" />\n`;

  $('head').append(tags);
  return canonicalHref;
}

/**
 * Ak stránka obsahuje páry [data-i18n="faq_qN"] / [data-i18n="faq_aN"], vygeneruje
 * FAQPage JSON-LD (pre Google rich results) z UŽ vyrenderovaného (prípadne preloženého)
 * textu — funguje automaticky pre sk aj pre /en /ua /de varianty.
 */
function injectFaqSchema($) {
  const questions = {};
  $('[data-i18n]').each((_, el) => {
    const key = $(el).attr('data-i18n');
    const m = /^faq_([qa])(\d+)$/.exec(key || '');
    if (!m) return;
    const [, kind, num] = m;
    questions[num] = questions[num] || {};
    if (kind === 'q') {
      questions[num].q = $(el).text().trim();
    } else {
      // HTML -> plain text (odstráni <strong>, <a>, <br> atď., ale necháme medzery)
      const text = $(el).text().replace(/\s*\n\s*/g, ' ').replace(/\s{2,}/g, ' ').trim();
      questions[num].a = text;
    }
  });

  const nums = Object.keys(questions).map(Number).sort((a, b) => a - b);
  if (!nums.length) return;

  const mainEntity = nums
    .map(n => questions[n])
    .filter(qa => qa.q && qa.a)
    .map(qa => ({
      '@type': 'Question',
      name: qa.q,
      acceptedAnswer: { '@type': 'Answer', text: qa.a }
    }));
  if (!mainEntity.length) return;

  const schema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity };
  $('head script[type="application/ld+json"][data-faq-schema]').remove();
  $('head').append(
    `<script type="application/ld+json" data-faq-schema="1">${JSON.stringify(schema)}</script>\n`
  );
}

/** Prepíše interné relatívne/absolútne linky tak, aby si držali jazykový prefix. */
function rewriteInternalLinks($, urlLangSegment) {
  const prefix = '/' + urlLangSegment;
  $('a[href]').each((_, el) => {
    const $el = $(el);
    const href = $el.attr('href');
    if (!href) return;
    if (/^(https?:|mailto:|tel:|whatsapp:|#|javascript:)/i.test(href)) return;
    if (href.startsWith(prefix + '/') || href === prefix) return;
    if (/^\/(gastrofest|download)(\/|$)/.test(href)) return; // bez jazykových verzií
    if (href === '/') {
      $el.attr('href', prefix + '/');
    } else if (href.startsWith('/')) {
      $el.attr('href', prefix + href);
    }
  });
}

/**
 * Do stránky pošle len jej jazyk a slovenčinu (záloha pre t()). Prepnutie jazyka vedie na inú adresu,
 * takže ostatné preklady by sa iba sťahovali navyše.
 */
function trimTranslations($, html, lang) {
  const all = extractTranslations(html);
  if (!all || !all.sk) return;
  // Odkazy v prekladoch musia ostať v jazyku stránky, rovnako ako odkazy v HTML.
  const prefix = html => (lang === 'sk' ? html : html.replace(/href="\/(?!\/|gastrofest|download)/g, `href="/${lang}/`));
  const keep = JSON.stringify(lang === 'sk' ? { sk: all.sk } : { sk: all.sk, [lang]: all[lang] },
    (_, value) => (typeof value === 'string' ? withIcons(prefix(value)) : value))
    .replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
  $('body script:not([src])').each((_, el) => {
    const src = $(el).html();
    const from = src.indexOf('const TRANSLATIONS = {');
    if (from === -1) return;
    const end = src.slice(from).match(/^[ \t]*\};[ \t]*\r?$/m);
    if (end) $(el).text(src.slice(0, from) + 'const TRANSLATIONS = ' + keep + ';' + src.slice(from + end.index + end[0].length));
  });
}

/**
 * @param {string} html   Pôvodný (slovenský) HTML obsah stránky.
 * @param {string} canonicalPath   Napr. '/' alebo '/kalkulacka' (bez jazykového prefixu).
 * @param {string|null} urlLangSegment  'en' | 'ua' | 'de' pre lokalizovanú verziu, null pre sk.
 * @param {function} [extend]  Doplnenie obsahu, dostane ($, jazyk) pred prepisom odkazov.
 * @returns {string} výsledné HTML
 */
function renderLocalized(html, canonicalPath, urlLangSegment, extend) {
  // BOM na začiatku súboru mýli parse5/cheerio (reparentuje celý <head> do <body>) —
  // prehliadače ho ticho ignorujú, ale server-side parser nie, tak ho tu odstránime.
  const clean = html.charCodeAt(0) === 0xFEFF ? html.slice(1) : html;
  const $ = cheerio.load(clean, { decodeEntities: false });
  if (extend) extend($, urlLangSegment || 'sk');
  $('body script[src^="/"]').each((_, el) => { $(el).attr('src', asset($(el).attr('src').slice(1))); });

  if (urlLangSegment) {
    const meta = LANG_SEGMENTS[urlLangSegment];
    if (!meta) return html;

    const translations = extractTranslations(html);
    const dict = translations && translations[urlLangSegment];
    if (dict) {
      $('[data-i18n]').each((_, el) => {
        const key = $(el).attr('data-i18n');
        if (dict[key] != null) $(el).html(dict[key]);
      });
      const eg = { en: 'e.g.', ua: 'напр.', de: 'z. B.' }[urlLangSegment];
      $('input[placeholder^="napr."]').each((_, el) => { $(el).attr('placeholder', $(el).attr('placeholder').replace('napr.', eg)); });
      // placeholder na CTA email inpute (blogy.html)
      const emailInput = $('#ctaEmailInput');
      if (emailInput.length && dict['email_placeholder']) {
        emailInput.attr('placeholder', dict['email_placeholder']);
      }
    }

    $('html').attr('lang', meta.htmlLang);
    rewriteInternalLinks($, urlLangSegment);
  }

  trimTranslations($, html, urlLangSegment || 'sk');
  applyPageMeta($, canonicalPath, urlLangSegment, injectHreflang($, canonicalPath, urlLangSegment));
  iconizeDom($);
  injectFaqSchema($);

  // Až po prepise odkazov: hlavička a pätička si jazykové adresy riešia samy.
  addChrome($, renderChrome(canonicalPath, urlLangSegment));
  return $.html();
}

/**
 * Stránka, ktorá existuje len po slovensky (články, 404). Nemá hreflang a prepínač jazykov vedie na langPath.
 * canonicalPath = null znamená stránku bez vlastnej adresy (404).
 */
function renderSlovakOnly(html, canonicalPath, langPath) {
  const $ = cheerio.load(html, { decodeEntities: false });
  iconizeDom($);
  if (canonicalPath) $('head').append(`<link rel="canonical" href="${SITE_ORIGIN + canonicalPath}" />\n`);
  addChrome($, renderChrome(canonicalPath || langPath, null, langPath));
  return $.html();
}

function addChrome($, chrome) {
  $('head').append(chrome.head);
  $('body').prepend(chrome.header);
  const firstScript = $('body > script').first();
  const end = chrome.footer + chrome.floats + chrome.consent;
  if (firstScript.length) firstScript.before(end);
  else $('body').append(end);
}

module.exports = { renderLocalized, renderSlovakOnly, extractTranslations, LANG_SEGMENTS };
