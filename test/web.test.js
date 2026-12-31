'use strict';
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const cheerio = require('cheerio');

process.env.BREVO_API_KEY = 'test';
process.env.BREVO_LIST_ID = '1';
delete process.env.GOOGLE_MAPS_API_KEY;
const { app } = require('../server');
const { loadOffers } = require('../lib/offers');

const realFetch = global.fetch;
let server, base, calls, broken, ip = 0;

before(() => new Promise(done => {
  // Brevo je nahradené: volania sa iba zapíšu, `broken` určí, čo má zlyhať.
  global.fetch = async (url, options) => {
    if (!String(url).includes('brevo.com')) return realFetch(url, options);
    const kind = String(url).includes('smtp') ? 'mail' : 'contact';
    calls.push({ kind, body: JSON.parse(options.body) });
    return new Response('{}', { status: broken.includes(kind) ? 500 : 201 });
  };
  server = app.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; done(); });
}));
after(() => { global.fetch = realFetch; server.close(); });
beforeEach(() => { calls = []; broken = []; });

const post = (path, body, from = `10.0.0.${++ip}`) => realFetch(base + path, {
  method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Real-IP': from }, body: JSON.stringify(body)
});
const LEAD = { name: 'Ján Test', phone: '0900 123 456', email: 'jan@example.com', note: 'Byt, 60 m²', lang: 'sk' };

const PAGES = ['/', '/eknihy', '/prvy-byt', '/dedicstvo', '/exekucia', '/rozvod', '/retazovy-obchod', '/kalkulacka',
  '/mapa', '/projekty', '/blogy', '/faq', '/o-mne', '/ocenenie-bytu', '/ochrana-sukromia'];
const LANGS = { '': 'sk', '/en': 'en', '/ua': 'uk', '/de': 'de' };

test('stránky vo všetkých jazykoch', async t => {
  for (const [prefix, code] of Object.entries(LANGS)) {
    for (const page of PAGES) {
      await t.test(`${prefix}${page}`, async () => {
        const res = await realFetch(base + prefix + page);
        assert.equal(res.status, 200);
        const $ = cheerio.load(await res.text());
        assert.equal($('html').attr('lang'), code);
        assert.equal($('h1').length, 1, 'jeden nadpis h1');
        assert.ok($('title').text().trim());
        assert.ok($('meta[name=description]').attr('content'));
        const ids = $('[id]').map((_, el) => $(el).attr('id')).get();
        assert.deepEqual(ids.filter((id, i) => ids.indexOf(id) !== i), [], 'duplicitné id');
        $('script[type="application/ld+json"]').each((_, el) => JSON.parse($(el).html()));
        if (prefix) {
          const lost = $('main a[href^="/"]').map((_, el) => $(el).attr('href')).get()
            .filter(h => !h.startsWith(prefix) && !/^\/(gastrofest|download)/.test(h));
          assert.deepEqual(lost, [], 'odkazy mimo jazyka');
        }
      });
    }
  }
});

test('vnútorné odkazy nevedú na 404', async () => {
  const links = new Set();
  for (const page of Object.keys(LANGS).flatMap(prefix => PAGES.map(p => prefix + p))) {
    const $ = cheerio.load(await (await realFetch(base + page)).text());
    $('a[href^="/"], link[href^="/"], script[src^="/"], img[src^="/"]').each((_, el) => links.add(($(el).attr('href') || $(el).attr('src')).split('#')[0]));
  }
  const dead = (await Promise.all([...links].map(async l => [(await realFetch(base + l)).status, l]))).filter(([s]) => s >= 400);
  assert.deepEqual(dead, []);
});

test('mapa: počty a zoznam sedia s ponuky.js', async () => {
  const offers = loadOffers();
  const $ = cheerio.load(await (await realFetch(`${base}/mapa`)).text());
  assert.equal($('.offer').length, offers.length);
  $('.mf-btn').each((_, el) => {
    const type = $(el).attr('data-type');
    assert.equal(+$(el).find('.mf-count').text(), offers.filter(o => type === 'all' || o.type === type).length);
  });
});

test('e-kniha: kontakt sa uloží a odkaz odíde v jazyku stránky', async () => {
  const res = await post('/api/subscribe', { email: 'a@example.com', bookType: 'ebook-dedicstvo', lang: 'de' });
  assert.equal(res.status, 200);
  const { downloadUrl } = await res.json();
  assert.equal(calls.filter(c => c.kind === 'contact').length, 1);
  const mail = calls.find(c => c.kind === 'mail').body;
  assert.equal(mail.to[0].email, 'a@example.com');
  assert.match(mail.htmlContent, /download\/ebook-dedicstvo/);
  assert.equal((await realFetch(base + downloadUrl)).headers.get('content-type'), 'application/pdf');
});

test('chybné vstupy sa odmietnu a nič sa neodošle', async () => {
  const bad = [['/api/subscribe', { email: 'zle', bookType: 'ebook-rozvod' }], ['/api/subscribe', { email: 'a@example.com', bookType: '__proto__' }],
    ['/api/lead', { ...LEAD, name: '' }], ['/api/lead', { ...LEAD, phone: '12' }], ['/api/lead', { ...LEAD, email: 'x@' }], ['/api/lead', { ...LEAD, email: { a: 1 } }]];
  for (const [path, body] of bad) assert.equal((await post(path, body)).status, 400, JSON.stringify(body));
  assert.equal(calls.length, 0);
});

test('robot, ktorý vyplní skryté pole, nič neodošle', async () => {
  await post('/api/lead', { ...LEAD, web: 'http://spam.example' });
  assert.equal(calls.length, 0);
});

test('ocenenie: HTML od návštevníka sa v e-maile neprejaví', async () => {
  assert.equal((await post('/api/lead', { ...LEAD, note: '<img src=x onerror=alert(1)>' })).status, 200);
  for (const c of calls.filter(c => c.kind === 'mail')) assert.doesNotMatch(c.body.htmlContent, /<img src=x/);
});

test('záujemca sa nestratí, keď zlyhá len jedna služba', async () => {
  broken = ['contact'];
  assert.equal((await post('/api/lead', LEAD)).status, 200);
  broken = ['mail'];
  assert.equal((await post('/api/lead', LEAD)).status, 200);
  broken = ['mail', 'contact'];
  assert.equal((await post('/api/lead', LEAD)).status, 502);
});

test('po 10 pokusoch z jednej adresy sa odosielanie zastaví', async () => {
  let last;
  for (let i = 0; i < 11; i++) last = await post('/api/subscribe', { email: 'a@example.com', bookType: 'ebook-rozvod' }, '10.9.9.9');
  assert.equal(last.status, 429);
});

test('hlavičky, neznáme adresy a chýbajúci kľúč mapy', async () => {
  const home = await realFetch(base + '/');
  assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(home.headers.get('x-powered-by'), null);
  assert.equal((await realFetch(base + '/neexistuje')).status, 404);
  assert.equal((await realFetch(base + '/api/neexistuje')).status, 404);
  assert.equal((await realFetch(base + '/api/maps-key')).status, 503);
});

test('ocenenie: ceny domov a pozemkov nie sú odvodené z ceny bytov', async () => {
  const html = await (await realFetch(`${base}/ocenenie-bytu`)).text();
  const prices = new Function(`return ${html.match(/const PRICE_M2 = (\{[\s\S]*?\n\});/)[1]}`)();
  for (const town of Object.keys(prices.byt)) {
    assert.ok(prices.dom[town] <= prices.byt[town], `dom, ${town}`);
    assert.ok(prices.pozemok[town] < 200, `pozemok, ${town}`);
  }
});
