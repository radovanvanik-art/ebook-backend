require('dotenv').config();
const express = require('express');
const compression = require('compression');
const path = require('path');
const fs = require('fs');
const { renderLocalized, renderSlovakOnly } = require('./lib/i18n-render');
const { articles, bySlug, articlePage, articleCards, articleForBook } = require('./lib/articles');
const { sitemapXml } = require('./lib/sitemap');
const { notFoundPage } = require('./lib/not-found');
const { formsRouter } = require('./lib/forms');
const { BOOKS } = require('./lib/mails');
const { addOffers } = require('./lib/offers');

const app = express();
app.disable('x-powered-by');
// Pred serverom je proxy Railway: protokol a adresa návštevníka sú v hlavičkách X-Forwarded-*.
app.set('trust proxy', 1);
const PORT = process.env.PORT || 3000;

// Prečíta stránku, doplní hreflang/canonical (a prípadne preloží obsah pre en/ua/de)
// a pošle výsledné HTML. urlLangSegment = null pre sk, inak 'en' | 'ua' | 'de'.
// Články sú len po slovensky, preto sa odkazy na ne vkladajú iba do slovenskej verzie.
function addContent(canonicalPath) {
    if (canonicalPath === '/mapa') return addOffers;
    return ($, lang) => {
        if (lang !== 'sk') return;
        if (canonicalPath === '/blogy') $('.blog-container').prepend(articleCards());
        else $('.other-books-section').before(articleForBook(canonicalPath.slice(1)));
    };
}

const rendered = new Map(); // hotové HTML; po reštarte (každé nasadenie) sa vytvorí nanovo
function sendLocalizedHtml(res, filePath, canonicalPath, urlLangSegment) {
    const cacheKey = `${urlLangSegment || 'sk'}${canonicalPath}|${new Date().getFullYear()}`;
    const useCache = !!process.env.RAILWAY_ENVIRONMENT_NAME || process.env.NODE_ENV === 'production';
    fs.readFile(filePath, 'utf8', (err, html) => {
        if (err) {
            console.error('[sendLocalizedHtml] read error:', err);
            return sendNotFound(res);
        }
        let out = useCache && rendered.get(cacheKey);
        try {
            if (!out) {
                out = renderLocalized(html, canonicalPath, urlLangSegment, addContent(canonicalPath));
                rendered.set(cacheKey, out);
            }
        } catch (renderErr) {
            console.error('[sendLocalizedHtml] render error:', renderErr);
            out = html;
        }
        // Minúta v prehliadači stačí na prednačítanie odkazov (site.js); bez no-store je aj krok späť okamžitý.
        res.setHeader('Cache-Control', 'private, max-age=60');
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.send(out);
    });
}

function sendSlovakOnly(res, status, html, canonicalPath, langPath) {
    res.status(status);
    res.setHeader('Cache-Control', 'private, max-age=60');
    res.type('html').send(renderSlovakOnly(html, canonicalPath, langPath));
}

function sendNotFound(res) {
    sendSlovakOnly(res, 404, notFoundPage(), null, '/');
}

// ─── HTTP → HTTPS + non-www → www redirect (produkcia) ──────────────────
app.use((req, res, next) => {
    const proto = req.headers['x-forwarded-proto'];
    const host = req.headers['x-forwarded-host'] || req.headers['host'] || '';
    const isHttp = proto === 'http';
    const isNonWww = host === 'radovanvanik.com';
    if (isHttp || isNonWww) {
        return res.redirect(301, 'https://www.radovanvanik.com' + req.url);
    }
    next();
});

app.use((req, res, next) => {
    res.set({
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'SAMEORIGIN',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
        'Content-Security-Policy': "base-uri 'self'; object-src 'none'; frame-ancestors 'self'; form-action 'self'"
    });
    if (req.secure) res.set('Strict-Transport-Security', 'max-age=31536000');
    next();
});
app.use(compression());

const subpages = ['prvy-byt', 'dedicstvo', 'exekucia', 'rozvod', 'retazovy-obchod', 'o-mne', 'mapa', 'faq', 'blogy', 'ocenenie-bytu', 'eknihy', 'kalkulacka', 'projekty', 'naklady-dashboard', 'ochrana-sukromia'];

// ─── Homepage (sk, default) — pred static middleware, aby sme mohli doplniť hreflang ──
app.get('/', (req, res) => {
    sendLocalizedHtml(res, path.join(__dirname, 'public', 'index.html'), '/', null);
});

// ─── /stránka.html → /stránka (musí byť pred static, inak by sa poslal surový súbor bez menu) ──
app.get(/^\/([a-z0-9-]+)\.html$/, (req, res, next) => {
    const page = req.params[0];
    if (page === 'index') return res.redirect(301, '/');
    if (subpages.includes(page)) return res.redirect(301, `/${page}`);
    next();
});

app.use(express.static(path.join(__dirname, 'public'), {
    maxAge: '7d',
    setHeaders: (res, filePath) => {
        const ext = path.extname(filePath).toLowerCase();
        if (res.req.query.v && (ext === '.css' || ext === '.js')) {
            // adresa obsahuje verziu súboru, po zmene sa zmení aj ona
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (ext === '.pdf') {
            res.setHeader('X-Robots-Tag', 'noindex'); // e-knihy sa sťahujú cez stránku s formulárom
        } else if (ext === '.html') {
            res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
            res.setHeader('Pragma', 'no-cache');
            res.setHeader('Expires', '0');
        } else if (['.webp', '.jpg', '.jpeg', '.png', '.gif', '.svg', '.ico', '.woff2', '.woff', '.mp4', '.webm'].includes(ext)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
    }
}));

// ─── FORMULÁRE: /api/subscribe a /api/lead ────────────────────────────────
app.use('/api', formsRouter);

app.get('/download/:bookName', (req, res) => {
    const bookName = req.params.bookName;
    if (!Object.hasOwn(BOOKS, bookName)) {
        return sendNotFound(res);
    }
    const file = path.join(__dirname, 'public', `${bookName}.pdf`);

    res.setHeader('X-Robots-Tag', 'noindex');
    res.download(file, `${bookName}.pdf`, (err) => {
        if (err) {
            // prerušené sťahovanie (zavretá karta) nie je chyba servera a odpovedať už nie je komu
            if (res.headersSent) return;
            console.error('PDF download error:', err);
            sendNotFound(res);
        }
    });
});

// ─── GOOGLE MAPS API KEY ──────────────────────────────────────────────────
app.get('/api/maps-key', (req, res) => {
    const key = process.env.GOOGLE_MAPS_API_KEY;
    if (!key) return res.status(503).json({ error: 'Mapa nie je nastavená.' });
    res.set('Cache-Control', 'private, max-age=3600').json({ key });
});

// ─── PODSTRÁNKY ───────────────────────────────────────────────────────────
subpages.forEach(page => {
    app.get(`/${page}`, (req, res) => {
        sendLocalizedHtml(res, path.join(__dirname, 'public', `${page}.html`), `/${page}`, null);
    });
});

// ─── ČLÁNKY BLOGU ─────────────────────────────────────────────────────────
app.get('/blogy/:slug', (req, res, next) => {
    const article = bySlug.get(req.params.slug);
    if (!article) return next();
    sendSlovakOnly(res, 200, articlePage(article), article.path, '/blogy');
});

// ─── JAZYKOVÉ VARIANTY /en /ua /de — server-side preložené verzie ─────────
// (SEO: crawler vidí reálny preložený obsah priamo v HTML, nielen po JS swape)
const LOCALIZED_PAGE_FILES = { '': 'index.html' };
subpages.forEach(page => { LOCALIZED_PAGE_FILES[page] = `${page}.html`; });

app.get('/:lang(en|ua|de)/:page?', (req, res, next) => {
    const { lang } = req.params;
    const page = req.params.page || '';
    const fileName = LOCALIZED_PAGE_FILES[page];
    if (!fileName) return next();
    const canonicalPath = page === '' ? '/' : `/${page}`;
    sendLocalizedHtml(res, path.join(__dirname, 'public', fileName), canonicalPath, lang);
});

// Presmerovanie /en/stránka.html → /en/stránka
app.get(/^\/(en|ua|de)\/(.+)\.html$/, (req, res) => {
    res.redirect(301, `/${req.params[0]}/${req.params[1]}`);
});

// ─── SEO FILES ────────────────────────────────────────────────────────────
app.get('/sitemap.xml', (req, res) => {
    res.type('application/xml').send(sitemapXml(['/', ...subpages.map(page => `/${page}`)], articles));
});

app.get('/favicon.ico', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'favicon.png'), { maxAge: '7d' });
});

app.get('/robots.txt', (req, res) => {
    res.setHeader('Content-Type', 'text/plain');
    res.sendFile(path.join(__dirname, 'public', 'robots.txt'));
});

// Neznáma adresa musí vrátiť 404, inak ju vyhľadávače berú ako kópiu úvodnej stránky.
app.use('/api', (req, res) => res.status(404).json({ error: 'Nenájdené.' }));
app.get('*', (req, res) => sendNotFound(res));

// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    const status = err.status >= 400 && err.status < 500 ? err.status : 500;
    if (status === 500) console.error('[server]', err);
    if (res.headersSent) return res.destroy();
    if (req.path.startsWith('/api/')) return res.status(status).json({ error: 'Požiadavku sa nepodarilo spracovať.' });
    res.status(status).type('text/plain').send('Niečo sa pokazilo. Skúste to znova alebo zavolajte na +421 948 310 950.');
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`✅ Server beží na http://localhost:${PORT}`);
    });
}

module.exports = { app };
