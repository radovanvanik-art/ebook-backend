'use strict';
/** Ponuky z public/ponuky.js (jediný zdroj): počty vo filtroch a zoznam pod mapou na /mapa. */

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const FILE = path.join(__dirname, '..', 'public', 'ponuky.js');
const TYPES = { byt: '🏢', dom: '🏠', pozemok: '🌿', chata: '🏡', ostatne: '🏭' };
const TEXT = {
  sk: { map: 'Ukázať na mape', ask: 'Mám záujem', open: 'Detail ponuky' },
  en: { map: 'Show on map', ask: 'I’m interested', open: 'Listing details' },
  ua: { map: 'Показати на карті', ask: 'Мене цікавить', open: 'Деталі пропозиції' },
  de: { map: 'Auf der Karte zeigen', ask: 'Ich habe Interesse', open: 'Angebotsdetails' }
};
const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

function loadOffers() {
  const src = fs.readFileSync(FILE, 'utf8').replace(/^\uFEFF/, '');
  return vm.runInNewContext(`${src}\n;PONUKY`, {}, { timeout: 1000 });
}

function card(p, i, t) {
  const type = Object.hasOwn(TYPES, p.type) ? p.type : 'ostatne';
  const ask = `https://wa.me/421948310950?text=${encodeURIComponent(`Dobrý deň, mám záujem o ponuku: ${p.title}.`)}`;
  const link = p.url && /^https:\/\//.test(p.url)
    ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${t.open}</a>`
    : `<a href="${esc(ask)}" target="_blank" rel="noopener">${t.ask}</a>`;
  return `<li class="offer" data-type="${type}"><span class="offer-ico">${TYPES[type]}</span><div><h3 lang="sk">${esc(p.title)}</h3><p lang="sk">${esc(p.info)}</p><div class="offer-links"><button type="button" data-offer="${i}">${t.map}</button>${link}</div></div></li>`;
}

function addOffers($, lang) {
  const offers = loadOffers();
  const count = type => offers.filter(p => type === 'all' || p.type === type).length;
  $('.mf-btn').each((_, el) => {
    const n = count($(el).attr('data-type'));
    if (n) $(el).find('.mf-count').text(n);
    else $(el).remove();
  });
  $('.map-badge-num').text(offers.length);
  $('#offers').html(offers.map((p, i) => card(p, i, TEXT[lang])).join('\n'));
}

module.exports = { addOffers, loadOffers };
