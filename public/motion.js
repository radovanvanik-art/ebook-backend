/* Animácie pre celý web, štýly sú v motion.css.
   Načítava sa v <head> bez defer: trieda .mo a udalosť pagereveal musia byť pred prvým vykreslením. */
(function () {
  var root = document.documentElement;
  // ocenenie-bytu volá moCount aj pri obmedzenom pohybe, vtedy ostane hotová hodnota
  window.moCount = function () {};
  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  root.classList.add('mo');

  /* Počas prechodu prehliadač posiela všetky kliknutia na <html>. Dotyk preto prechod hneď ukončí
     a kliknutie sa odovzdá prvku, ktorý je pod prstom alebo kurzorom. */
  window.moClickThrough = function (vt) {
    var running = true, pressed = false;
    vt.ready.catch(function () { /* prerušený prechod */ });
    function onDown() {
      if (!running) return;
      pressed = true;
      vt.skipTransition();
    }
    function onClick(e) {
      if (!running && !pressed) return;
      stop();
      if (e.target !== root || !e.detail) return;
      vt.skipTransition();
      vt.finished.then(function () {
        var el = document.elementFromPoint(e.clientX, e.clientY);
        if (!el || el === root) return;
        var field = el.closest('input, select, textarea');
        if (field) field.focus();
        el.dispatchEvent(new MouseEvent('click', {
          bubbles: true, cancelable: true, composed: true, view: window, detail: 1,
          clientX: e.clientX, clientY: e.clientY,
          ctrlKey: e.ctrlKey, metaKey: e.metaKey, shiftKey: e.shiftKey, altKey: e.altKey
        }));
      });
    }
    function stop() {
      window.removeEventListener('pointerdown', onDown, true);
      window.removeEventListener('click', onClick, true);
    }
    window.addEventListener('pointerdown', onDown, true);
    window.addEventListener('click', onClick, true);
    vt.finished.then(function () {
      running = false;
      if (pressed) setTimeout(stop, 1000); // kliknutie príde až po pustení
      else stop();
    });
  };

  window.addEventListener('pagereveal', function (e) {
    if (!e.viewTransition) return;
    root.classList.add('mo-vt');
    window.moClickThrough(e.viewTransition);
  });

  /** Číslo v texte narastie od nuly; ostatný text (+, €) ostane a na konci je presne pôvodný obsah. */
  window.moCount = function (el, ms) {
    var full = el.textContent;
    var m = full.match(/\d[\d\s\u00a0\u202f]*/);
    if (!m) return;
    var raw = m[0].replace(/\s+$/, '');
    var target = +raw.replace(/\D/g, '');
    var sep = (raw.match(/\D/) || [''])[0];
    if (target < 5) return;
    var id = el._mo = (el._mo || 0) + 1, start, last = full;
    requestAnimationFrame(function step(now) {
      // Obsah medzitým zmenil niekto iný (preklad, nový výpočet): neprepisujeme ho.
      if (el._mo !== id || el.textContent !== last) return;
      start = start || now;
      var p = Math.min(1, (now - start) / (ms || 1400));
      var n = String(Math.round(target * (1 - Math.pow(1 - p, 4)))).replace(/\B(?=(\d{3})+(?!\d))/g, sep);
      last = el.textContent = p < 1 ? full.replace(raw, n) : full;
      if (p < 1) requestAnimationFrame(step);
    });
  };

  document.addEventListener('DOMContentLoaded', function () {
    /* Odkrývanie: prvky, ktoré prídu naraz, idú postupne za sebou. */
    var io = new IntersectionObserver(function (entries) {
      entries.filter(function (e) { return e.isIntersecting; }).forEach(function (e, i) {
        e.target.style.setProperty('--i', Math.min(i, 6));
        e.target.classList.add('in');
        io.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    document.querySelectorAll('.reveal').forEach(function (el) { io.observe(el); });

    var nums = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        nums.unobserve(e.target);
        window.moCount(e.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('.stat-num, .photo-stat-num, .bh-stat-num').forEach(function (el) {
      if (!/^\s*20\d\d\s*$/.test(el.textContent)) nums.observe(el); // letopočet sa neráta
    });

    /* Kliknutá obálka sa pri prechode premení na knihu na ďalšej stránke. */
    document.addEventListener('click', function (e) {
      var link = e.target.closest && e.target.closest('a[href]');
      if (!link || document.querySelector('.book-3d')) return;
      var card = link.closest('.bc-card') || link;
      var cover = card.querySelector('.cover, .bc-book');
      if (!cover) return;
      document.querySelectorAll('.cover, .bc-book').forEach(function (c) { c.style.viewTransitionName = ''; });
      cover.style.viewTransitionName = 'kniha';
    });

    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    document.querySelectorAll('.path, .project-card, .bc-card, .shelf .cover, .book-3d').forEach(function (el) {
      var tilt = !el.matches('.bc-card');
      var max = el.matches('.cover, .book-3d') ? 12 : 4;
      if (tilt) el.classList.add('mo-tilt');
      if (el.matches('.path, .project-card, .bc-card')) {
        var glow = document.createElement('span');
        glow.className = 'mo-glow';
        glow.setAttribute('aria-hidden', 'true');
        el.appendChild(glow);
      }
      var box = el.closest('.shelf a, .book-visual') || el; // obal sa nehýbe, náklon preto netrasie
      box.addEventListener('pointermove', function (e) {
        var r = box.getBoundingClientRect();
        var x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', x * 100 + '%');
        el.style.setProperty('--my', y * 100 + '%');
        if (!tilt) return;
        var dx = x - 0.5, dy = y - 0.5;
        el.style.setProperty('--tx', (-dy || 0.001).toFixed(3));
        el.style.setProperty('--ty', dx.toFixed(3));
        el.style.setProperty('--ta', (Math.min(1, Math.hypot(dx, dy) * 1.6) * max).toFixed(2) + 'deg');
      });
      box.addEventListener('pointerleave', function () { el.style.setProperty('--ta', '0deg'); });
    });
  });
})();
