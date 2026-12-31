# ebook-backend — radovanvanik.com

Landing page a backend pre radovanvanik.com — realitný maklér Radovan Vaník
(Reality Najbývanie, Ružomberok). Statické stránky v `public/`, servované cez
malý Express server (`server.js`), lead capture a email cez Brevo, nasadené na
Railway.

## Stack

- Node.js + Express (statický hosting `public/`, pár API routes, SEO redirecty)
- Brevo (kontakty + transakčné emaily pre `/api/subscribe` a `/api/lead`)
- Google Maps JS API (`/mapa`)
- Žiadny build krok — čisté HTML/CSS/JS na strane klienta

## Lokálne spustenie

```bash
npm install
cp .env.example .env   # doplň skutočné hodnoty (Brevo API key, Google Maps key...)
npm start
```

Server beží na `http://localhost:3000` (alebo podľa `PORT` v `.env`). Bez
platného `BREVO_API_KEY` formuláre (`/eknihy`, `/ocenenie-bytu`) zbehnú
vizuálne, ale odoslanie e-mailu zlyhá — to je pri lokálnom vývoji očakávané.

## Štruktúra

- `server.js` — statický hosting, redirecty (http→https, non-www→www,
  `.html`→bez prípony), `/api/subscribe` (e-book lead magnet), `/api/lead`
  (ocenenie nehnuteľnosti), `/download/:bookName` (PDF e-knihy)
- `public/` — jednotlivé stránky, každá je samostatný `.html` súbor. Menu, pätu,
  plávajúce tlačidlá, súhlas s cookies a spoločné štýly dopĺňa `lib/site-chrome.js`
- `lib/forms.js` — `/api/subscribe` a `/api/lead`: kontroly, limit pokusov, pasca na
  robotov. Texty e-mailov sú v `lib/mails.js`, volania Brevo v `lib/brevo.js`
- `lib/icons.js` + `public/icons.svg` — emoji v textoch sa pri odoslaní stránky
  nahradia ikonami (Lucide, licencia ISC)
- `public/ponuky.js` — jediný zdroj ponúk na `/mapa`; počty aj zoznam pod mapou z neho
  vytvorí `lib/offers.js`
- `public/consent.js` — Google Analytics sa načíta až po súhlase návštevníka

- `content/blogy/` — články blogu (`/blogy/<názov-súboru>`). Nový článok je
  jeden nový súbor podľa existujúcich; výpis na `/blogy`, sitemap a
  štruktúrované dáta sa doplnia samy (`lib/articles.js`)
- `lib/page-meta.js` — titulky a popisy pre `/en`, `/ua`, `/de`
- `/sitemap.xml` generuje `lib/sitemap.js`, neznáme adresy vracajú 404

## Testy

```bash
npm test
```

Testy nepotrebujú kľúče ani internet, Brevo je v nich nahradené. Overujú všetky
stránky vo všetkých jazykoch, formuláre (aj výpadok Brevo) a hlavičky.

## Doména

`radovanvanik.com` aj `www.radovanvanik.com` smerujú cez Cloudflare (DNS only)
na Railway; server presmeruje adresu bez `www` na `www`.
