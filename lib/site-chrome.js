'use strict';
/**
 * Spoločná hlavička a pätička pre všetky stránky.
 *
 * Stránky ich nemajú v HTML súboroch; server ich vkladá v renderLocalized().
 * Zmena menu sa teda robí iba tu, naraz pre všetky stránky a všetky jazyky.
 * Štýly sú v public/site.css, správanie mobilného menu v public/site.js, animácie v public/motion.css a motion.js.
 */

const { asset } = require('./asset');

const TEXT = {
  sk: {
    home: 'Domov', books: 'E-knihy', calc: 'Kalkulačka', map: 'Mapa ponúk', it: 'IT projekty',
    blog: 'Blog', faq: 'FAQ', about: 'O mne', value: 'Oceniť nehnuteľnosť', call: 'Zavolať Radovanovi',
    menu: 'Menu', mainNav: 'Hlavné menu', lang: 'Jazyk', role: 'Realitný maklér · Reality Najbývanie',
    colSite: 'Na stránke', colBooks: 'E-knihy zadarmo', colContact: 'Kontakt', privacy: 'Ochrana súkromia',
    b1: 'Váš prvý byt', b2: 'Zdedený byt', b3: 'Exekúcia na dverách', b4: 'Rozvod a predaj majetku', b5: 'Reťazový obchod',
    skip: 'Preskočiť na obsah',
    contactQuick: 'Rýchly kontakt', whatsapp: 'Napíšte na WhatsApp', cookies: 'Nastavenia cookies',
    ccTitle: 'Môžem merať návštevnosť?', ccText: 'Štatistiky Google Analytics mi ukážu, čo na webe ľudia hľadajú. Zapnú sa, len ak súhlasíte.', ccMore: 'Viac o súkromí', ccYes: 'Súhlasím', ccNo: 'Odmietnuť'
  },
  en: {
    home: 'Home', books: 'E-books', calc: 'Calculator', map: 'Listings map', it: 'IT projects',
    blog: 'Blog', faq: 'FAQ', about: 'About me', value: 'Value your property', call: 'Call Radovan',
    menu: 'Menu', mainNav: 'Main menu', lang: 'Language', role: 'Real estate agent · Reality Najbývanie',
    colSite: 'On this site', colBooks: 'Free e-books', colContact: 'Contact', privacy: 'Privacy',
    b1: 'Your first home', b2: 'An inherited property', b3: 'Foreclosure at the door', b4: 'Divorce and selling assets', b5: 'Chain transaction',
    skip: 'Skip to content',
    contactQuick: 'Quick contact', whatsapp: 'Message on WhatsApp', cookies: 'Cookie settings',
    ccTitle: 'May I measure visits?', ccText: 'Google Analytics statistics show me what people look for on this site. They only run if you agree.', ccMore: 'More about privacy', ccYes: 'Accept', ccNo: 'Decline'
  },
  ua: {
    home: 'Головна', books: 'Е-книги', calc: 'Калькулятор', map: 'Карта пропозицій', it: 'IT-проєкти',
    blog: 'Блог', faq: 'Питання', about: 'Про мене', value: 'Оцінити нерухомість', call: 'Зателефонувати Радовану',
    menu: 'Меню', mainNav: 'Головне меню', lang: 'Мова', role: 'Агент з нерухомості · Reality Najbývanie',
    colSite: 'На сайті', colBooks: 'Безкоштовні е-книги', colContact: 'Контакт', privacy: 'Конфіденційність',
    b1: 'Ваше перше житло', b2: 'Успадкована квартира', b3: 'Виконавче провадження на порозі', b4: 'Розлучення та продаж майна', b5: 'Ланцюгова угода',
    skip: 'Перейти до вмісту',
    contactQuick: 'Швидкий контакт', whatsapp: 'Написати у WhatsApp', cookies: 'Налаштування cookies',
    ccTitle: 'Чи можу я вимірювати відвідуваність?', ccText: 'Статистика Google Analytics показує мені, що люди шукають на сайті. Вона вмикається лише за вашої згоди.', ccMore: 'Більше про конфіденційність', ccYes: 'Погоджуюсь', ccNo: 'Відхилити'
  },
  de: {
    home: 'Startseite', books: 'E-Books', calc: 'Rechner', map: 'Angebotskarte', it: 'IT-Projekte',
    blog: 'Blog', faq: 'FAQ', about: 'Über mich', value: 'Immobilie bewerten', call: 'Radovan anrufen',
    menu: 'Menü', mainNav: 'Hauptmenü', lang: 'Sprache', role: 'Immobilienmakler · Reality Najbývanie',
    colSite: 'Auf dieser Seite', colBooks: 'Kostenlose E-Books', colContact: 'Kontakt', privacy: 'Datenschutz',
    b1: 'Ihre erste Wohnung', b2: 'Eine geerbte Immobilie', b3: 'Zwangsvollstreckung vor der Tür', b4: 'Scheidung und Vermögensverkauf', b5: 'Kettengeschäft',
    skip: 'Zum Inhalt springen',
    contactQuick: 'Schnellkontakt', whatsapp: 'Auf WhatsApp schreiben', cookies: 'Cookie-Einstellungen',
    ccTitle: 'Darf ich Besuche messen?', ccText: 'Die Statistik von Google Analytics zeigt mir, was auf der Website gesucht wird. Sie läuft nur, wenn Sie zustimmen.', ccMore: 'Mehr zum Datenschutz', ccYes: 'Zustimmen', ccNo: 'Ablehnen'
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
  whatsapp: '<svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
  phone: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>'
};

// Čím sa začne správa na WhatsAppe, podľa toho, na ktorej stránke návštevník je.
const WA_TOPIC = {
  '/ocenenie-bytu': 'rád by som sa poradil ohľadom ocenenia nehnuteľnosti.',
  '/kalkulacka': 'rád by som sa poradil ohľadom hypotéky.',
  '/mapa': 'mám záujem o ponuku z mapy na vašom webe.',
  '/projekty': 'mám záujem o aplikáciu alebo web.',
  '/naklady-dashboard': 'zaujala by ma podobná appka ako Náklady Dashboard.'
};
const waLink = page => `https://wa.me/${PHONE.replace(/\D/g, '')}?text=${encodeURIComponent(`Dobrý deň, ${WA_TOPIC[page] || 'rád by som sa poradil ohľadom nehnuteľnosti.'}`)}`;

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
      <address>Podhora 1330/48<br>034 01 Ružomberok</address>
      <a href="https://www.najbyvanie.sk" target="_blank" rel="noopener">najbyvanie.sk</a>
      <a href="https://www.facebook.com/radovan.vanik" target="_blank" rel="noopener">Facebook</a>
      <a href="https://www.instagram.com/radovanvanik" target="_blank" rel="noopener">Instagram</a>
    </div>
  </div>
  <div class="sf-end"><span>© ${new Date().getFullYear()} Radovan Vaník</span><span class="sf-legal"><a href="${to('/ochrana-sukromia')}">${t.privacy}</a><button type="button" data-consent-open>${t.cookies}</button></span></div>
</footer>
`;

  const floats = `
<aside class="floats" aria-label="${t.contactQuick}">
  <a href="${waLink(canonicalPath)}" class="float-btn float-wa" target="_blank" rel="noopener" aria-label="${t.whatsapp}"><span class="float-tip" aria-hidden="true">${t.whatsapp}</span>${ICON.whatsapp}</a>
  <a href="${tel}" class="float-btn float-ph" aria-label="${t.call}"><span class="float-tip" aria-hidden="true">${t.call}</span>${ICON.phone}</a>
</aside>
`;

  // Lišta je skrytá, zobrazí ju public/consent.js, kým sa návštevník nerozhodne.
  const consent = `
<section class="cc" id="cc" aria-labelledby="ccTitle" hidden>
  <h2 id="ccTitle">${t.ccTitle}</h2>
  <p>${t.ccText} <a href="${to('/ochrana-sukromia')}">${t.ccMore}</a></p>
  <div class="cc-btns"><button type="button" data-consent="no">${t.ccNo}</button><button type="button" data-consent="yes">${t.ccYes}</button></div>
</section>
`;

  return {
    header,
    footer,
    floats,
    consent,
    head: `<link rel="icon" href="/favicon.svg" type="image/svg+xml" />\n<link rel="icon" href="/favicon.png" type="image/png" sizes="96x96" />\n<link rel="apple-touch-icon" href="/apple-touch-icon.png" />\n<link rel="stylesheet" href="${asset('site.css')}" />\n<link rel="stylesheet" href="${asset('motion.css')}" />\n<script src="${asset('motion.js')}"></script>\n<script src="${asset('consent.js')}" defer></script>\n<script src="${asset('site.js')}" defer></script>\n`
  };
}

module.exports = { renderChrome };
