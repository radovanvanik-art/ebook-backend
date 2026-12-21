/* Spoločné správanie hlavičky (vkladá ju lib/site-chrome.js). */
(function () {
  var btn = document.getElementById('shBurger');
  var menu = document.getElementById('shMenu');

  function setOpen(open) {
    menu.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    document.documentElement.classList.toggle('sh-open', open);
  }
  if (btn && menu) {
    btn.addEventListener('click', function () { setOpen(menu.hidden); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) { setOpen(false); btn.focus(); }
    });
    document.addEventListener('click', function (e) {
      if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) setOpen(false);
    });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    window.matchMedia('(min-width: 1121px)').addEventListener('change', function (m) { if (m.matches) setOpen(false); });
  }

  /* Stránka sa začne sťahovať, keď na odkaz ukáže myš alebo prst, a klik je potom skoro okamžitý. */
  if (!(navigator.connection && navigator.connection.saveData)) {
    var done = {};
    var warm = function (e) {
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a || a.origin !== location.origin || a.pathname === location.pathname || a.target === '_blank' || a.hasAttribute('download') || /^\/(download|api)\/|\.\w+$/.test(a.pathname)) return;
      var url = a.pathname + a.search;
      if (done[url]) return;
      done[url] = 1;
      fetch(url, { priority: 'low', credentials: 'same-origin' }).catch(function () { delete done[url]; });
    };
    document.addEventListener('pointerover', warm, { passive: true });
    document.addEventListener('touchstart', warm, { passive: true });
  }

  // Stránky pri načítaní čítajú zvolený jazyk z localStorage, preto ho uložíme pred prechodom.
  document.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('lang', a.getAttribute('data-lang')); } catch (_) { /* súkromný režim */ }
    });
  });
})();
