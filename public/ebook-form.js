/* Formulár na stiahnutie e-knihy, spoločný pre všetkých päť stránok. Texty berie z t() na stránke. */
(function () {
  'use strict';
  const form = document.getElementById('form-wrap');
  if (!form) return;
  const book = form.dataset.book;
  const input = document.getElementById('email-input');
  const button = document.getElementById('submit-btn');
  const error = document.getElementById('err-el');
  const done = document.getElementById('success-wrap');
  const lang = (location.pathname.match(/^\/(en|ua|de)(?:\/|$)/) || [])[1] || 'sk';

  function fail(message) {
    error.textContent = message;
    error.style.display = message ? 'block' : 'none';
    input.style.borderColor = message ? '#D94F3B' : '';
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }
  input.addEventListener('input', () => fail(''));

  form.addEventListener('submit', async e => {
    e.preventDefault();
    fail('');
    const email = input.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      fail(t('form_err_email'));
      input.focus();
      return;
    }
    button.disabled = true;
    button.textContent = t('form_sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, bookType: book, lang, web: form.elements.web.value })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) throw new Error(data.error || t('form_err_server'));
      form.style.display = 'none';
      done.style.display = 'block';
      done.focus({ preventScroll: true });
      document.getElementById('download-link').click();
      if (typeof gtag !== 'undefined') gtag('event', 'ebook_download', { ebook: book.replace('ebook-', '') });
    } catch (err) {
      button.disabled = false;
      button.innerHTML = t('form_submit');
      // TypeError = výpadok siete, jeho text je pre návštevníka nezrozumiteľný
      fail(err instanceof TypeError ? t('form_err_server') : err.message);
    }
  });
})();
