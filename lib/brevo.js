'use strict';
/** Brevo: uloženie kontaktu a odoslanie e-mailu. Každé volanie má časový limit a pri neúspechu vyhodí chybu. */

const API = 'https://api.brevo.com/v3';
const TIMEOUT_MS = 10000;

const senderEmail = () => process.env.BREVO_SENDER_EMAIL;
const senderName = () => process.env.BREVO_SENDER_NAME || 'Radovan Vaník';
const ownerEmail = () => process.env.MY_EMAIL || senderEmail();

async function call(path, body) {
  const res = await fetch(API + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'api-key': process.env.BREVO_API_KEY || '' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS)
  });
  if (res.ok) return;
  const err = await res.json().catch(() => ({}));
  if (err.code === 'duplicate_parameter') return; // kontakt už existuje
  throw new Error(`Brevo ${path} ${res.status} ${err.code || ''} ${err.message || ''}`.trim());
}

const saveContact = (email, listId, attributes) =>
  call('/contacts', { email, listIds: [Number.parseInt(listId, 10)], updateEnabled: true, attributes });

const sendMail = ({ to, name, subject, html, replyTo }) => call('/smtp/email', {
  sender: { name: senderName(), email: senderEmail() },
  to: [name ? { email: to, name } : { email: to }],
  ...(replyTo ? { replyTo } : {}),
  subject,
  htmlContent: html
});

module.exports = { saveContact, sendMail, ownerEmail, senderName };
