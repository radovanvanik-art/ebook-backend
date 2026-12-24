'use strict';
/**
 * Spoločná hlavička a pätička pre všetky stránky.
 *
 * Stránky ich nemajú v HTML súboroch; server ich vkladá v renderLocalized().
 * Zmena menu sa teda robí iba tu, naraz pre všetky stránky a všetky jazyky.
 * Štýly sú v public/site.css, správanie mobilného menu v public/site.js, animácie v public/motion.css a motion.js.
 */

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const TEXT = {
  sk: {
    home: 'Domov', books: 'E-knihy', calc: 'Kalkulačka', map: 'Mapa ponúk', it: 'IT projekty',
    blog: 'Blog', faq: 'FAQ', about: 'O mne', value: 'Oceniť nehnuteľnosť', call: 'Zavolať Radovanovi',
    menu: 'Menu', mainNav: 'Hlavné menu', lang: 'Jazyk', role: 'Realitný maklér · Reality Najbývanie',
    colSite: 'Na stránke', colBooks: 'E-knihy zadarmo', colContact: 'Kontakt', privacy: 'Ochrana súkromia',
    b1: 'Váš prvý byt', b2: 'Zdedený byt', b3: 'Exekúcia na dverách', b4: 'Rozvod a predaj majetku', b5: 'Reťazový obchod',
    skip: 'Preskočiť na obsah'
  },
  en: {
    home: 'Home', books: 'E-books', calc: 'Calculator', map: 'Listings map', it: 'IT projects',
    blog: 'Blog', faq: 'FAQ', about: 'About me', value: 'Value your property', call: 'Call Radovan',
    menu: 'Menu', mainNav: 'Main menu', lang: 'Language', role: 'Real estate agent · Reality Najbývanie',
    colSite: 'On this site', colBooks: 'Free e-books', colContact: 'Contact', privacy: 'Privacy',
    b1: 'Your first home', b2: 'An inherited property', b3: 'Foreclosure at the door', b4: 'Divorce and selling assets', b5: 'Chain transaction',
    skip: 'Skip to content'
  },
  ua: {
    home: 'Головна', books: 'Е-книги', calc: 'Калькулятор', map: 'Карта пропозицій', it: 'IT-проєкти',
    blog: 'Блог', faq: 'Питання', about: 'Про мене', value: 'Оцінити нерухомість', call: 'Зателефонувати Радовану',
    menu: 'Меню', mainNav: 'Головне меню', lang: 'Мова', role: 'Агент з нерухомості · Reality Najbývanie',
    colSite: 'На сайті', colBooks: 'Безкоштовні е-книги', colContact: 'Контакт', privacy: 'Конфіденційність',
    b1: 'Ваше перше житло', b2: 'Успадкована квартира', b3: 'Виконавче провадження на порозі', b4: 'Розлучення та продаж майна', b5: 'Ланцюгова угода',
    skip: 'Перейти до вмісту'
  },
  de: {
    home: 'Startseite', books: 'E-Books', calc: 'Rechner', map: 'Angebotskarte', it: 'IT-Projekte',
    blog: 'Blog', faq: 'FAQ', about: 'Über mich', value: 'Immobilie bewerten', call: 'Radovan anrufen',
    menu: 'Menü', mainNav: 'Hauptmenü', lang: 'Sprache', role: 'Immobilienmakler · Reality Najbývanie',
    colSite: 'Auf dieser Seite', colBooks: 'Kostenlose E-Books', colContact: 'Kontakt', privacy: 'Datenschutz',
    b1: 'Ihre erste Wohnung', b2: 'Eine geerbte Immobilie', b3: 'Zwangsvollstreckung vor der Tür', b4: 'Scheidung und Vermögensverkauf', b5: 'Kettengeschäft',
    skip: 'Zum Inhalt springen'
  }
};

const LANGS = [
  { seg: 'sk', flag: 'sk', name: 'Slovenčina', alt: 'SK', hreflang: 'sk' },
  { seg: 'en', flag: 'gb', name: 'English', alt: 'EN', hreflang: 'en' },
  { seg: 'ua', flag: 'ua', name: 'Українська', alt: 'UA', hreflang: 'uk' },
  { seg: 'de', flag: 'de', name: 'Deutsch', alt: 'DE', hreflang: 'de' }
];

const MAIN_LINKS = [
  ['/eknihy', 'books'], ['/kalkulacka', 'calc'], ['/mapa', 'map'], ['/projekty', 'it'],
  ['/blogy', 'blog'], ['/faq', 'faq'], ['/o-mne', 'about']
];
const BOOK_LINKS = [
  ['/prvy-byt', 'b1'], ['/dedicstvo', 'b2'], ['/exekucia', 'b3'], ['/rozvod', 'b4'], ['/retazovy-obchod', 'b5']
];
// Podstránka -> položka menu, ktorá sa má zvýrazniť.
const SECTION_OF = { '/naklady-dashboard': '/projekty' };
BOOK_LINKS.forEach(([href]) => { SECTION_OF[href] = '/eknihy'; });

const PHONE = '+421 948 310 950';
const ICON = {
  phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>'
};

/** ?v= podľa času zmeny súboru, aby prehliadač po nasadení nedržal staré CSS/JS. */
function asset(file) {
  let v = '0';
  try { v = Math.floor(fs.statSync(path.join(PUBLIC_DIR, file)).mtimeMs).toString(36); } catch (_) { /* bez verzie */ }
  return `/${file}?v=${v}`;
}

function langHref(seg, canonicalPath) {
  return seg === 'sk' ? canonicalPath : '/' + seg + canonicalPath;
}

function langSwitcher(current, canonicalPath, idSuffix, t) {
  const items = LANGS.map(l => {
    const on = l.seg === current;
    return `<a class="lang-btn${on ? ' active' : ''}" id="lang-${l.seg}${idSuffix}" href="${langHref(l.seg, canonicalPath)}" hreflang="${l.hreflang}" data-lang="${l.seg}" title="${l.name}"${on ? ' aria-current="true"' : ''}><img src="/flags/${l.flag}.svg" alt="${l.alt}" width="20" height="14"></a>`;
  }).join('');
  return `<div class="sh-lang" role="group" aria-label="${t.lang}">${items}</div>`;
}

/** langPath: kam vedie prepínač jazykov, ak stránka nemá vlastné preklady. */
function renderChrome(canonicalPath, urlLangSegment, langPath = canonicalPath) {
  const lang = urlLangSegment || 'sk';
  const t = TEXT[lang];
  const to = href => (urlLangSegment ? '/' + urlLangSegment + href : href);
  const active = SECTION_OF[canonicalPath] || (canonicalPath.startsWith('/blogy/') ? '/blogy' : canonicalPath);
  const link = ([href, key]) =>
    `<a href="${to(href)}"${href === active ? ' class="is-active" aria-current="page"' : ''}>${t[key]}</a>`;
  const tel = 'tel:' + PHONE.replace(/\s/g, '');

  const header = `
<a class="sh-skip" href="#obsah">${t.skip}</a>
<header class="sh" role="banner">
  <a href="${to('/')}" class="sh-brand">Radovan Vaník</a>
  <nav class="sh-nav" aria-label="${t.mainNav}">${MAIN_LINKS.map(link).join('')}</nav>
  <div class="sh-end">
    ${langSwitcher(lang, langPath, '', t)}
    <a href="${tel}" class="sh-phone" aria-label="${t.call}" title="${PHONE}">${ICON.phone}</a>
    <a href="${to('/ocenenie-bytu')}" class="sh-cta">${t.value}</a>
    <button type="button" class="sh-burger" id="shBurger" aria-label="${t.menu}" aria-expanded="false" aria-controls="shMenu"><span></span><span></span></button>
  </div>
</header>
<div class="sh-menu" id="shMenu" hidden>
  <nav aria-label="${t.mainNav}">${MAIN_LINKS.map(link).join('')}</nav>
  <a href="${to('/ocenenie-bytu')}" class="sh-cta">${t.value}</a>
  <div class="sh-menu-foot">
    <a href="${tel}" class="sh-menu-tel">${ICON.phone}${PHONE}</a>
    ${langSwitcher(lang, langPath, '-m', t)}
  </div>
</div>
<span id="obsah" tabindex="-1"></span>
`;

  const footer = `
<footer class="sf" role="contentinfo">
  <div class="sf-in">
    <div class="sf-brand">
      <a href="${to('/')}" class="sf-name">Radovan Vaník</a>
      <p>${t.role}</p>
      <p><a href="https://www.realitynb.sk" target="_blank" rel="noopener">Ružomberok</a> · Liptovský Mikuláš · Dolný Kubín</p>
    </div>
    <nav class="sf-col" aria-label="${t.colSite}"><h2>${t.colSite}</h2>${MAIN_LINKS.map(link).join('')}</nav>
    <nav class="sf-col" aria-label="${t.colBooks}"><h2>${t.colBooks}</h2>${BOOK_LINKS.map(link).join('')}</nav>
    <div class="sf-col"><h2>${t.colContact}</h2>
      <a href="${tel}">${PHONE}</a>
      <a href="https://www.najbyvanie.sk" target="_blank" rel="noopener">najbyvanie.sk</a>
      <a href="https://www.facebook.com/radovan.vanik" target="_blank" rel="noopener">Facebook</a>
      <a href="https://www.instagram.com/radovanvanik" target="_blank" rel="noopener">Instagram</a>
    </div>
  </div>
  <div class="sf-end"><span>© ${new Date().getFullYear()} Radovan Vaník</span><a href="https://eur-lex.europa.eu/legal-content/SK/TXT/PDF/?uri=CELEX:32016R0679&amp;from=SK" target="_blank" rel="noopener">${t.privacy}</a></div>
</footer>
`;

  return {
    header,
    footer,
    head: `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />\n<link rel="icon" href="/favicon.png" type="image/png" sizes="96x96" />\n<link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n<link rel="stylesheet" href="${asset('site.css')}" />\n<link rel="stylesheet" href="${asset('motion.css')}" />\n<script src="${asset('motion.js')}"></script>\n<script src="${asset('site.js')}" defer></script>\n`
  };
}

module.exports = { renderChrome };
