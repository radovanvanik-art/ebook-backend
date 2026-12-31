/* Google Analytics sa načíta až po súhlase. Lištu a odkaz v pätičke vkladá lib/site-chrome.js. */
(function () {
  var ID = 'G-X4R17WCR42', KEY = 'suhlas', YEAR = 365 * 864e5;
  var box = document.getElementById('cc');
  var on = false, opener = null;

  function read() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      return saved && Date.now() - saved.t < YEAR ? saved.v : null; // po roku sa opýtame znova
    } catch (_) { return null; }
  }
  function save(v) {
    try { localStorage.setItem(KEY, JSON.stringify({ v: v, t: Date.now() })); } catch (_) { /* súkromný režim */ }
  }

  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { if (on) window.dataLayer.push(arguments); };

  function start() {
    if (on) return;
    on = true;
    window['ga-disable-' + ID] = false;
    if (start.done) return;
    start.done = true;
    window.gtag('js', new Date());
    window.gtag('config', ID);
    var load = function () {
      var s = document.createElement('script');
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
      s.async = true;
      document.head.appendChild(s);
    };
    if (document.readyState === 'complete') load(); else window.addEventListener('load', load);
  }
  function stop() {
    on = false;
    window['ga-disable-' + ID] = true;
    document.cookie.split('; ').forEach(function (c) {
      var name = c.split('=')[0];
      if (!/^_ga/.test(name)) return;
      ['', '; domain=' + location.hostname, '; domain=.' + location.hostname.replace(/^www\./, '')].forEach(function (d) {
        document.cookie = name + '=; path=/; max-age=0' + d;
      });
    });
  }
  function show(open) {
    if (!box) return;
    box.hidden = !open;
    document.documentElement.classList.toggle('cc-open', open);
  }

  var choice = read();
  if (choice === 'yes') start();
  else if (choice === null) show(true);

  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('[data-consent], [data-consent-open], a[href^="tel:"], a[href*="//wa.me/"]');
    if (!el) return;
    if (el.hasAttribute('data-consent-open')) {
      opener = el;
      show(true);
      box.querySelector('button').focus();
    } else if (el.hasAttribute('data-consent')) {
      var yes = el.getAttribute('data-consent') === 'yes';
      save(yes ? 'yes' : 'no');
      if (yes) start(); else stop();
      show(false);
      if (opener) opener.focus();
      opener = null;
    } else {
      window.gtag('event', 'contact', { method: el.protocol === 'tel:' ? 'phone' : 'whatsapp' });
    }
  });
})();
