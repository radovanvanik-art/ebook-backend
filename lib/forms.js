'use strict';
/**
 * Formuláre: /api/subscribe (e-knihy, blog) a /api/lead (ocenenie nehnuteľnosti).
 *
 * Záujemca sa nesmie stratiť: uloženie kontaktu a upozornenie bežia nezávisle a stačí, aby prešlo jedno z nich.
 */

const express = require('express');
const rateLimit = require('express-rate-limit');
const { saveContact, sendMail, ownerEmail, senderName } = require('./brevo');
const { BOOKS, leadConfirmation, bookDelivery, ownerNotice } = require('./mails');

const BLOG_CTA = 'blog-cta-dedicstvo';
const EMAIL = /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/;

const ERR = {
  sk: { limit: 'Príliš veľa pokusov. Skúste to o pár minút alebo mi zavolajte.', email: 'Zadajte platný e-mail.', name: 'Zadajte meno a priezvisko.', phone: 'Zadajte platné telefónne číslo.', send: 'Odoslanie sa nepodarilo. Skúste to znova alebo zavolajte na +421 948 310 950.' },
  en: { limit: 'Too many attempts. Try again in a few minutes or call me.', email: 'Please enter a valid email.', name: 'Please enter your full name.', phone: 'Please enter a valid phone number.', send: 'Sending failed. Try again or call +421 948 310 950.' },
  ua: { limit: 'Забагато спроб. Спробуйте за кілька хвилин або зателефонуйте мені.', email: 'Введіть дійсний email.', name: 'Введіть ім’я та прізвище.', phone: 'Введіть дійсний номер телефону.', send: 'Не вдалося надіслати. Спробуйте ще раз або зателефонуйте: +421 948 310 950.' },
  de: { limit: 'Zu viele Versuche. Versuchen Sie es in ein paar Minuten erneut oder rufen Sie mich an.', email: 'Bitte geben Sie eine gültige E-Mail-Adresse ein.', name: 'Bitte geben Sie Ihren Vor- und Nachnamen ein.', phone: 'Bitte geben Sie eine gültige Telefonnummer ein.', send: 'Senden fehlgeschlagen. Versuchen Sie es erneut oder rufen Sie +421 948 310 950 an.' }
};

/** Text z formulára: iba reťazec, bez riadiacich znakov, orezaný na rozumnú dĺžku. */
function text(value, max, multiline) {
  if (typeof value !== 'string') return '';
  const clean = multiline ? value.replace(/\r\n?/g, '\n').replace(/[^\P{Cc}\n]/gu, '') : value.replace(/[\p{Cc}\s]+/gu, ' ');
  return clean.trim().slice(0, max);
}
const langOf = body => (body && Object.hasOwn(ERR, body.lang) ? body.lang : 'sk');

async function anyOk(tasks) {
  const results = await Promise.allSettled(Object.values(tasks));
  Object.keys(tasks).forEach((name, i) => {
    if (results[i].status === 'rejected') console.error(`[formulár] ${name}:`, results[i].reason.message);
  });
  return results.some(r => r.status === 'fulfilled');
}
const inBackground = (name, promise) => { promise.catch(err => console.error(`[formulár] ${name}:`, err.message)); };

const limiter = rateLimit({
  windowMs: 10 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  // Adresu návštevníka do X-Real-IP vždy zapisuje Railway a to, čo poslal klient, prepíše.
  keyGenerator: req => req.get('x-real-ip') || req.ip,
  handler: (req, res) => res.status(429).json({ error: ERR[langOf(req.body)].limit })
});

const router = express.Router();
router.use(['/subscribe', '/lead'], express.json({ limit: '20kb' }), limiter, (req, res, next) => {
  if (!req.body || typeof req.body !== 'object') req.body = {};
  // Pole „web" je pre ľudí skryté. Vyplní ho iba robot, tomu odpovieme, akoby všetko prešlo.
  if (req.body.web) return res.json({ success: true });
  next();
});

router.post('/subscribe', async (req, res) => {
  const lang = langOf(req.body);
  const email = text(req.body.email, 254);
  const bookType = text(req.body.bookType, 60);
  if (!EMAIL.test(email)) return res.status(400).json({ error: ERR[lang].email });
  const isBook = Object.hasOwn(BOOKS, bookType);
  if (!isBook && bookType !== BLOG_CTA) return res.status(400).json({ error: ERR[lang].send });

  const contact = saveContact(email, process.env.BREVO_LIST_ID, { BOOK_TYPE: bookType });
  const tasks = isBook
    ? { 'uloženie kontaktu': contact, 'odoslanie e-knihy': sendMail({ to: email, ...bookDelivery(lang, bookType) }) }
    : {
      'uloženie kontaktu': contact,
      'upozornenie na záujemcu': sendMail({
        to: ownerEmail(), name: senderName(), replyTo: { email }, subject: `Záujem o ocenenie z blogu: ${email}`,
        html: ownerNotice({ heading: 'Záujemca z blogu chce ocenenie', rows: [['E-mail', email], ['Jazyk', lang]], note: 'Na stránke dostal prísľub, že sa mu ozvete do 24 hodín.' })
      })
    };
  if (!(await anyOk(tasks))) return res.status(502).json({ error: ERR[lang].send });
  res.json({ success: true, ...(isBook ? { downloadUrl: `/download/${bookType}` } : {}) });
});

router.post('/lead', async (req, res) => {
  const lang = langOf(req.body);
  const name = text(req.body.name, 120);
  const phone = text(req.body.phone, 40);
  const email = text(req.body.email, 254);
  const note = text(req.body.note, 4000, true);
  if (!name) return res.status(400).json({ error: ERR[lang].name, field: 'name' });
  if (phone.replace(/\D/g, '').length < 6) return res.status(400).json({ error: ERR[lang].phone, field: 'phone' });
  if (!EMAIL.test(email)) return res.status(400).json({ error: ERR[lang].email, field: 'email' });

  const [firstName, ...rest] = name.split(' ');
  const saved = await anyOk({
    'uloženie kontaktu': saveContact(email, process.env.BREVO_LIST_ID_LEADS || '3', {
      FIRSTNAME: firstName, LASTNAME: rest.join(' '), NOTE: `Tel: ${phone}\n${note}`
    }),
    'upozornenie na záujemcu': sendMail({
      to: ownerEmail(), name: senderName(), replyTo: { email, name }, subject: `Nový záujemca o ocenenie: ${name}`,
      html: ownerNotice({ heading: 'Nový záujemca o ocenenie', rows: [['Meno', name], ['Telefón', phone], ['E-mail', email], ['Jazyk', lang]], note, phone })
    })
  });
  if (!saved) return res.status(502).json({ error: ERR[lang].send });

  inBackground('potvrdenie klientovi', sendMail({ to: email, name: firstName, ...leadConfirmation(lang, firstName) }));
  res.json({ success: true });
});

module.exports = { formsRouter: router };
