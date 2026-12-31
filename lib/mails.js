'use strict';
/** Texty e-mailov, ktoré posielajú formuláre. Všetko, čo zadal návštevník, prechádza cez esc(). */

const { SITE_ORIGIN } = require('./site-origin');

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
const PHONE = '+421 948 310 950';
const TEL = 'tel:+421948310950';

const BOOKS = {
  'ebook-prvy-byt': { sk: 'Váš prvý byt', en: 'Your first home', ua: 'Ваше перше житло', de: 'Ihre erste Wohnung' },
  'ebook-dedicstvo': { sk: 'Zdedený byt', en: 'An inherited property', ua: 'Успадкована квартира', de: 'Eine geerbte Immobilie' },
  'ebook-exekucia': { sk: 'Exekúcia na dverách', en: 'Foreclosure at the door', ua: 'Виконавче провадження на порозі', de: 'Zwangsvollstreckung vor der Tür' },
  'ebook-rozvod': { sk: 'Rozvod a predaj majetku', en: 'Divorce and selling assets', ua: 'Розлучення та продаж майна', de: 'Scheidung und Vermögensverkauf' },
  'ebook-retazovy-obchod': { sk: 'Reťazový obchod', en: 'Chain transaction', ua: 'Ланцюгова угода', de: 'Kettengeschäft' }
};

const TEXT = {
  sk: {
    role: 'Realitný maklér · Reality Najbývanie', bye: 'S pozdravom,', urgent: 'Ak sa chcete porozprávať hneď, zavolajte mi:',
    leadSubject: 'Vaša žiadosť o ocenenie nehnuteľnosti bola prijatá', leadHi: n => `Ďakujem za váš záujem, ${n}!`,
    lead1: 'Vašu žiadosť o bezplatné ocenenie nehnuteľnosti som dostal.',
    lead2: 'Do <strong>24 hodín</strong> sa vám ozvem s odhadom ceny, ktorý zohľadní aj stav nehnuteľnosti a predaje vo vašej lokalite.',
    bookSubject: b => `Vaša e-kniha: ${b}`, bookHi: 'Ďakujem za záujem o e-knihu',
    book1: b => `E-knihu <strong>${b}</strong> si môžete kedykoľvek stiahnuť tu:`, bookBtn: 'Stiahnuť PDF',
    bookLang: '', why: 'Tento e-mail ste dostali, lebo niekto zadal vašu adresu na radovanvanik.com. Ak ste to neboli vy, odpíšte mi a adresu vymažem.'
  },
  en: {
    role: 'Real estate agent · Reality Najbývanie', bye: 'Kind regards,', urgent: 'If you would like to talk right away, call me:',
    leadSubject: 'Your property valuation request has been received', leadHi: n => `Thank you for your interest, ${n}!`,
    lead1: 'I have received your request for a free property valuation.',
    lead2: 'I will get back to you within <strong>24 hours</strong> with a price estimate that also reflects the condition of the property and sales in your area.',
    bookSubject: b => `Your e-book: ${b}`, bookHi: 'Thank you for your interest in the e-book',
    book1: b => `You can download <strong>${b}</strong> here at any time:`, bookBtn: 'Download PDF',
    bookLang: 'The e-book is in Slovak.', why: 'You received this email because someone entered your address on radovanvanik.com. If it was not you, reply and I will delete it.'
  },
  ua: {
    role: 'Агент з нерухомості · Reality Najbývanie', bye: 'З повагою,', urgent: 'Якщо хочете поговорити відразу, зателефонуйте мені:',
    leadSubject: 'Вашу заявку на оцінку нерухомості отримано', leadHi: n => `Дякую за ваш інтерес, ${n}!`,
    lead1: 'Я отримав вашу заявку на безкоштовну оцінку нерухомості.',
    lead2: 'Протягом <strong>24 годин</strong> я зв’яжуся з вами з оцінкою ціни, яка враховує стан нерухомості та продажі у вашому районі.',
    bookSubject: b => `Ваша е-книга: ${b}`, bookHi: 'Дякую за інтерес до е-книги',
    book1: b => `Е-книгу <strong>${b}</strong> можна будь-коли завантажити тут:`, bookBtn: 'Завантажити PDF',
    bookLang: 'Е-книга словацькою мовою.', why: 'Ви отримали цей лист, бо хтось вказав вашу адресу на radovanvanik.com. Якщо це були не ви, дайте відповідь, і я її видалю.'
  },
  de: {
    role: 'Immobilienmakler · Reality Najbývanie', bye: 'Mit freundlichen Grüßen', urgent: 'Wenn Sie gleich sprechen möchten, rufen Sie mich an:',
    leadSubject: 'Ihre Anfrage zur Immobilienbewertung ist eingegangen', leadHi: n => `Vielen Dank für Ihr Interesse, ${n}!`,
    lead1: 'Ich habe Ihre Anfrage zur kostenlosen Immobilienbewertung erhalten.',
    lead2: 'Innerhalb von <strong>24 Stunden</strong> melde ich mich mit einer Preisschätzung, die auch den Zustand der Immobilie und Verkäufe in Ihrer Umgebung berücksichtigt.',
    bookSubject: b => `Ihr E-Book: ${b}`, bookHi: 'Vielen Dank für Ihr Interesse am E-Book',
    book1: b => `Sie können <strong>${b}</strong> jederzeit hier herunterladen:`, bookBtn: 'PDF herunterladen',
    bookLang: 'Das E-Book ist auf Slowakisch.', why: 'Sie erhalten diese E-Mail, weil jemand Ihre Adresse auf radovanvanik.com eingegeben hat. Falls Sie das nicht waren, antworten Sie mir und ich lösche sie.'
  }
};

const button = (href, label) => `<p style="margin:24px 0"><a href="${href}" style="display:inline-block;background:#c8851f;color:#0a0a0a;padding:12px 22px;border-radius:8px;text-decoration:none;font-weight:bold">${label}</a></p>`;

function clientMail(t, heading, body) {
  return `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.6;max-width:520px;margin:0 auto;color:#222">
<h2 style="color:#8a5a10;font-size:22px">${heading}</h2>
${body}
<p style="margin-top:24px">${t.urgent}<br><a href="${TEL}" style="font-size:18px;font-weight:bold;color:#8a5a10">${PHONE}</a></p>
<p style="margin-top:28px">${t.bye}<br><strong>Radovan Vaník</strong><br>${t.role}</p>
<hr style="margin:24px 0;border:none;border-top:1px solid #eee">
<p style="font-size:12px;color:#767676">${t.why}</p>
</div>`;
}

function leadConfirmation(lang, firstName) {
  const t = TEXT[lang];
  return { subject: t.leadSubject, html: clientMail(t, t.leadHi(esc(firstName)), `<p>${t.lead1}</p><p>${t.lead2}</p>`) };
}

function bookDelivery(lang, bookType) {
  const t = TEXT[lang];
  const title = BOOKS[bookType][lang];
  const body = `<p>${t.book1(title)}</p>${button(`${SITE_ORIGIN}/download/${bookType}`, t.bookBtn)}${t.bookLang ? `<p>${t.bookLang}</p>` : ''}`;
  return { subject: t.bookSubject(title), html: clientMail(t, t.bookHi, body) };
}

/** Upozornenie pre Radovana. rows = [popis, hodnota]. */
function ownerNotice({ heading, rows, note, phone }) {
  const tel = String(phone || '').replace(/[^\d+]/g, '');
  return `<div style="font-family:Arial,sans-serif;font-size:15px;max-width:560px;margin:0 auto;color:#222">
<h2 style="color:#8a5a10">${esc(heading)}</h2>
<table style="width:100%;border-collapse:collapse;margin-bottom:16px">${rows.map(([k, v]) => `<tr><td style="padding:6px 0;color:#666;width:140px">${esc(k)}:</td><td><strong>${esc(v) || 'neuvedené'}</strong></td></tr>`).join('')}</table>
${note ? `<div style="background:#f9f6f0;border-left:3px solid #c8851f;padding:16px;font-size:14px;line-height:1.8">${esc(note).replace(/\n/g, '<br>')}</div>` : ''}
${tel ? button(`tel:${tel}`, 'Zavolať klientovi') : ''}
</div>`;
}

module.exports = { BOOKS, leadConfirmation, bookDelivery, ownerNotice };
