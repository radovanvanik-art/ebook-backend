'use strict';
/**
 * Titulky a popisy jazykových verzií (/en, /ua, /de) pre vyhľadávače a zdieľanie.
 * Slovenské sú priamo v HTML súboroch v public/.
 */

const PAGE_META = {
  '/ochrana-sukromia': {
    en: ['Privacy | Radovan Vaník', 'What personal data radovanvanik.com processes, why, who receives it and how to have it deleted or withdraw consent.'],
    ua: ['Конфіденційність | Radovan Vaník', 'Які персональні дані обробляє сайт radovanvanik.com, навіщо, хто їх отримує та як їх видалити або відкликати згоду.'],
    de: ['Datenschutz | Radovan Vaník', 'Welche personenbezogenen Daten radovanvanik.com verarbeitet, warum, wer sie erhält und wie Sie Löschung oder Widerruf verlangen.']
  },
  '/': {
    en: ['Real Estate Agent in Ružomberok, Slovakia | Radovan Vaník', 'Real estate agent in Ružomberok and the Liptov region. Help with selling, buying, inheritance and divorce, plus free e-books and a mortgage calculator.'],
    ua: ['Агент з нерухомості в Ружомберку, Словаччина | Radovan Vaník', 'Агент з нерухомості в Ружомберку та регіоні Ліптов. Допомога з продажем, купівлею, спадщиною та розлученням, безкоштовні е-книги й іпотечний калькулятор.'],
    de: ['Immobilienmakler in Ružomberok, Slowakei | Radovan Vaník', 'Immobilienmakler in Ružomberok und der Region Liptau. Hilfe bei Verkauf, Kauf, Erbschaft und Scheidung, dazu kostenlose E-Books und ein Hypothekenrechner.']
  },
  '/eknihy': {
    en: ['Free Real Estate E-books | Radovan Vaník', 'Five free e-books on property in Slovakia: first home, inheritance, foreclosure, divorce and buying while selling. Download as PDF.'],
    ua: ['Безкоштовні е-книги про нерухомість | Radovan Vaník', 'П’ять безкоштовних е-книг про нерухомість у Словаччині: перше житло, спадщина, виконавче провадження, розлучення та ланцюгова угода.'],
    de: ['Kostenlose E-Books über Immobilien | Radovan Vaník', 'Fünf kostenlose E-Books über Immobilien in der Slowakei: erste Wohnung, Erbschaft, Zwangsvollstreckung, Scheidung und Kettengeschäft.']
  },
  '/prvy-byt': {
    en: ['Your First Home: Free E-book for Buyers | Radovan Vaník', 'A free guide to buying your first home in Slovakia: budget, mortgage, viewings, reservation and purchase contract.'],
    ua: ['Ваше перше житло: безкоштовна е-книга | Radovan Vaník', 'Безкоштовний посібник з купівлі першого житла у Словаччині: бюджет, іпотека, огляди, договір бронювання та купівлі.'],
    de: ['Ihre erste Wohnung: kostenloses E-Book | Radovan Vaník', 'Kostenloser Ratgeber zum Kauf der ersten Wohnung in der Slowakei: Budget, Hypothek, Besichtigung, Reservierungs- und Kaufvertrag.']
  },
  '/dedicstvo': {
    en: ['Inherited a Property in Slovakia? Free E-book | Radovan Vaník', 'A free guide for anyone who inherited a flat, house or land in Slovakia: probate, co-owners, tax and selling.'],
    ua: ['Успадкували нерухомість? Безкоштовна е-книга | Radovan Vaník', 'Безкоштовний посібник для тих, хто успадкував квартиру, будинок чи землю у Словаччині: спадкова справа, співвласники, податки та продаж.'],
    de: ['Immobilie in der Slowakei geerbt? Kostenloses E-Book | Radovan Vaník', 'Kostenloser Ratgeber für geerbte Wohnungen, Häuser und Grundstücke in der Slowakei: Nachlassverfahren, Miteigentümer, Steuern und Verkauf.']
  },
  '/exekucia': {
    en: ['Foreclosure at the Door: Free E-book | Radovan Vaník', 'What to do when your property in Slovakia faces foreclosure: your options, the time you have and selling before an auction.'],
    ua: ['Виконавче провадження на порозі: безкоштовна е-книга | Radovan Vaník', 'Що робити, коли нерухомості у Словаччині загрожує стягнення: ваші можливості, строки та продаж до аукціону.'],
    de: ['Zwangsvollstreckung vor der Tür: kostenloses E-Book | Radovan Vaník', 'Was tun, wenn Ihrer Immobilie in der Slowakei die Zwangsvollstreckung droht: Möglichkeiten, Fristen und Verkauf vor der Versteigerung.']
  },
  '/rozvod': {
    en: ['Divorce and Selling Property: Free E-book | Radovan Vaník', 'A free guide to dividing and selling a shared home in Slovakia: joint ownership, mortgage, price and agreement.'],
    ua: ['Розлучення та продаж майна: безкоштовна е-книга | Radovan Vaník', 'Безкоштовний посібник з поділу та продажу спільного житла у Словаччині: спільна власність, іпотека, ціна та угода.'],
    de: ['Scheidung und Immobilienverkauf: kostenloses E-Book | Radovan Vaník', 'Kostenloser Ratgeber zur Aufteilung und zum Verkauf der gemeinsamen Immobilie in der Slowakei: Miteigentum, Hypothek, Preis und Einigung.']
  },
  '/retazovy-obchod': {
    en: ['Selling and Buying at the Same Time: Free E-book | Radovan Vaník', 'How to sell your current home and buy a new one without two mortgages. A free step-by-step guide with checklists.'],
    ua: ['Продаж і купівля одночасно: безкоштовна е-книга | Radovan Vaník', 'Як продати своє житло та купити нове без двох іпотек. Безкоштовний покроковий посібник із контрольними списками.'],
    de: ['Gleichzeitig verkaufen und kaufen: kostenloses E-Book | Radovan Vaník', 'Wie Sie Ihre Wohnung verkaufen und eine neue kaufen, ohne zwei Hypotheken. Kostenlose Anleitung mit Checklisten.']
  },
  '/ocenenie-bytu': {
    en: ['Free Property Valuation in Ružomberok and Liptov | Radovan Vaník', 'Find out the market value of your flat, house or land in Ružomberok and the surrounding area. Free, within 24 hours.'],
    ua: ['Безкоштовна оцінка нерухомості в Ружомберку | Radovan Vaník', 'Дізнайтеся ринкову вартість квартири, будинку чи ділянки в Ружомберку та околицях. Безкоштовно, протягом 24 годин.'],
    de: ['Kostenlose Immobilienbewertung in Ružomberok | Radovan Vaník', 'Erfahren Sie den Marktwert Ihrer Wohnung, Ihres Hauses oder Grundstücks in Ružomberok und Umgebung. Kostenlos, innerhalb von 24 Stunden.']
  },
  '/kalkulacka': {
    en: ['Mortgage Calculator: Monthly Payment | Radovan Vaník', 'Free mortgage calculator. Work out the monthly payment, the total amount paid and the split between principal and interest.'],
    ua: ['Іпотечний калькулятор: щомісячний платіж | Radovan Vaník', 'Безкоштовний іпотечний калькулятор. Розрахуйте щомісячний платіж, загальну суму та співвідношення тіла кредиту й відсотків.'],
    de: ['Hypothekenrechner: monatliche Rate | Radovan Vaník', 'Kostenloser Hypothekenrechner. Berechnen Sie die Monatsrate, die Gesamtsumme und das Verhältnis von Tilgung und Zinsen.']
  },
  '/mapa': {
    en: ['Property Listings Map: Ružomberok, Liptov, Vrútky | Radovan Vaník', 'A map of current properties from Reality Najbývanie around Ružomberok, Liptovský Mikuláš and Vrútky.'],
    ua: ['Карта нерухомості: Ружомберок, Ліптов, Врутки | Radovan Vaník', 'Карта актуальних пропозицій Reality Najbývanie в околицях Ружомберка, Ліптовського Мікулаша та Вруток.'],
    de: ['Immobilienkarte: Ružomberok, Liptau, Vrútky | Radovan Vaník', 'Karte der aktuellen Angebote von Reality Najbývanie rund um Ružomberok, Liptovský Mikuláš und Vrútky.']
  },
  '/faq': {
    en: ['Selling and Buying Property in Ružomberok: FAQ | Radovan Vaník', 'Answers to common questions about selling and buying property in Ružomberok and Liptov: inheritance, divorce, foreclosure, mortgages.'],
    ua: ['Питання про купівлю та продаж нерухомості в Ружомберку | Radovan Vaník', 'Відповіді на поширені питання про продаж і купівлю нерухомості в Ружомберку та Ліптові: спадщина, розлучення, стягнення, іпотека.'],
    de: ['Immobilien in Ružomberok kaufen und verkaufen: FAQ | Radovan Vaník', 'Antworten auf häufige Fragen zu Kauf und Verkauf von Immobilien in Ružomberok und der Liptau: Erbschaft, Scheidung, Vollstreckung, Hypothek.']
  },
  '/blogy': {
    en: ['Real Estate Blog | Radovan Vaník, Ružomberok', 'Practical advice on selling, buying, inheriting and dividing property in Slovakia from a local real estate agent.'],
    ua: ['Блог про нерухомість | Radovan Vaník, Ружомберок', 'Практичні поради щодо продажу, купівлі, спадкування та поділу нерухомості у Словаччині від місцевого агента.'],
    de: ['Immobilien-Blog | Radovan Vaník, Ružomberok', 'Praktische Tipps zu Verkauf, Kauf, Erbschaft und Aufteilung von Immobilien in der Slowakei von einem Makler vor Ort.']
  },
  '/o-mne': {
    en: ['About Radovan Vaník, Real Estate Agent in Ružomberok', 'Radovan Vaník is a real estate agent with Reality Najbývanie in Ružomberok who helps people sell, buy or inherit property without stress.'],
    ua: ['Про Радована Ваніка, агента з нерухомості в Ружомберку', 'Радован Ванік, агент з нерухомості Reality Najbývanie в Ружомберку. Допомагає продати, купити чи успадкувати нерухомість без стресу.'],
    de: ['Über Radovan Vaník, Immobilienmakler in Ružomberok', 'Radovan Vaník ist Immobilienmakler bei Reality Najbývanie in Ružomberok und hilft beim stressfreien Verkaufen, Kaufen und Erben von Immobilien.']
  },
  '/projekty': {
    en: ['Apps, Websites and Dashboards | Radovan Vaník', 'Apps and websites built by Radovan Vaník: GastroFest, a cost dashboard for small businesses and a website for a fence company.'],
    ua: ['Застосунки, сайти та дашборди | Radovan Vaník', 'Застосунки й сайти Радована Ваніка: GastroFest, дашборд витрат для малого бізнесу та сайт компанії з виробництва огорож.'],
    de: ['Apps, Websites und Dashboards | Radovan Vaník', 'Apps und Websites von Radovan Vaník: GastroFest, ein Kosten-Dashboard für kleine Unternehmen und die Website einer Zaunfirma.']
  },
  '/naklady-dashboard': {
    en: ['Cost Dashboard for Small Businesses: App Demo | Radovan Vaník', 'A demo of an app that tracks costs and profit for a small business: dashboard, stock, wages and automatic invoice import. Sample data only.'],
    ua: ['Дашборд витрат для малого бізнесу: демо | Radovan Vaník', 'Демо застосунку для обліку витрат і прибутку малого бізнесу: дашборд, склад, зарплати та автоматичний імпорт рахунків. Лише зразкові дані.'],
    de: ['Kosten-Dashboard für kleine Unternehmen: App-Demo | Radovan Vaník', 'Demo einer App für Kosten und Gewinn kleiner Unternehmen: Dashboard, Lager, Löhne und automatischer Rechnungsimport. Nur Beispieldaten.']
  }
};

const OG_LOCALE = { en: 'en_US', ua: 'uk_UA', de: 'de_DE' };

/** Preloží titulok, popis a údaje pre zdieľanie; pre slovenčinu nerobí nič. */
function applyPageMeta($, canonicalPath, lang, url) {
  const meta = lang && PAGE_META[canonicalPath] && PAGE_META[canonicalPath][lang];
  if (!meta) return;
  const [title, description] = meta;
  $('head > title').text(title);
  $('meta[name="description"], meta[property="og:description"], meta[name="twitter:description"]').attr('content', description);
  $('meta[property="og:title"], meta[name="twitter:title"]').attr('content', title);
  $('meta[property="og:url"]').attr('content', url);
  $('meta[property="og:locale"]').attr('content', OG_LOCALE[lang]);
  $('meta[name="keywords"]').remove();
}

module.exports = { PAGE_META, applyPageMeta };
