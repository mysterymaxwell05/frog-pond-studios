/* Frog Pond Studios — theme, menu, lightbox, contact form */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Theme ---------- */
  var toggle = document.querySelector('.theme-toggle');
  function label() {
    if (!toggle) return;
    var next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    toggle.setAttribute('aria-label', 'Switch to ' + next + ' theme');
    toggle.setAttribute('title', 'Switch to ' + next + ' theme');
  }
  function setTheme(t, save) {
    if (!reduce.matches) {
      root.classList.add('theme-anim');
      clearTimeout(setTheme._t);
      setTheme._t = setTimeout(function () { root.classList.remove('theme-anim'); }, 300);
    }
    root.dataset.theme = t;
    if (save) { try { localStorage.setItem('fps-theme', t); } catch (e) {} }
    label();
  }
  label();
  if (toggle) toggle.addEventListener('click', function () {
    setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
  });
  // Follow the system setting until the visitor picks a theme.
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  var onSys = function (e) {
    var saved = null;
    try { saved = localStorage.getItem('fps-theme'); } catch (err) {}
    if (saved !== 'light' && saved !== 'dark') setTheme(e.matches ? 'dark' : 'light', false);
  };
  if (mq.addEventListener) mq.addEventListener('change', onSys);
  // Keep tabs in sync.
  window.addEventListener('storage', function (e) {
    if (e.key === 'fps-theme' && (e.newValue === 'light' || e.newValue === 'dark')) setTheme(e.newValue, false);
  });

  /* ---------- Mobile menu ---------- */
  var btn = document.querySelector('.menu-toggle');
  var list = document.getElementById('nav-list');
  function closeMenu(focusBtn) {
    if (!btn || btn.getAttribute('aria-expanded') !== 'true') return;
    btn.setAttribute('aria-expanded', 'false');
    btn.setAttribute('aria-label', 'Open menu');
    list.classList.remove('open');
    if (focusBtn) btn.focus();
  }
  if (btn && list) {
    btn.addEventListener('click', function () {
      var open = btn.getAttribute('aria-expanded') === 'true';
      if (open) { closeMenu(false); return; }
      btn.setAttribute('aria-expanded', 'true');
      btn.setAttribute('aria-label', 'Close menu');
      list.classList.add('open');
      var first = list.querySelector('a');
      if (first) first.focus();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(true); });
    document.addEventListener('click', function (e) {
      if (!list.contains(e.target) && !btn.contains(e.target)) closeMenu(false);
    });
    list.addEventListener('focusout', function (e) {
      if (e.relatedTarget && !list.contains(e.relatedTarget) && e.relatedTarget !== btn) closeMenu(false);
    });
    window.addEventListener('resize', function () { if (window.innerWidth > 760) closeMenu(false); });
    // A page restored from the back/forward cache should never show an open menu.
    window.addEventListener('pageshow', function () { closeMenu(false); });
  }

  /* ---------- No dragging images or links ---------- */
  document.querySelectorAll('img, a').forEach(function (el) { el.setAttribute('draggable', 'false'); });
  document.addEventListener('dragstart', function (e) { if (!e.target.closest || !e.target.closest('input, textarea')) e.preventDefault(); });

  /* ---------- Page transitions ---------- */
  document.addEventListener('click', function (e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-lightbox')) return;
    var href = a.getAttribute('href');
    if (!href || href.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(href)) return;
    var url = new URL(a.href, location.href);
    if (url.protocol !== location.protocol || url.host !== location.host) return;   // external sites open normally
    if (url.pathname === location.pathname && url.hash) return;
    if (reduce.matches) return;
    e.preventDefault();
    root.classList.add('page-leaving');
    setTimeout(function () { location.href = a.href; }, 190);
  });
  // Coming back with Back/Forward shows the page again straight away.
  window.addEventListener('pageshow', function () { root.classList.remove('page-leaving'); });

  /* ---------- Screenshot lightbox ---------- */
  var dlg = document.querySelector('.lightbox');
  if (dlg && dlg.showModal) {
    var img = document.createElement('img');
    img.alt = '';
    dlg.insertBefore(img, dlg.firstChild);
    var opener = null;
    document.querySelectorAll('[data-lightbox]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        opener = a;
        var thumb = a.querySelector('img');
        img.src = a.getAttribute('href');
        img.alt = thumb ? thumb.alt : '';
        dlg.showModal();
      });
    });
    dlg.querySelector('.lightbox-close').addEventListener('click', function () { dlg.close(); });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', function () { if (opener) opener.focus(); });
  }

  /* ---------- Contact form ---------- */
  var form = document.querySelector('.contact-form');
  if (form) {
    var status = form.querySelector('.form-status');
    var submit = form.querySelector('button[type="submit"]');
    var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    function check(el) {
      var v = el.value.trim();
      var ok = v.length > 0;
      if (el.type === 'email') ok = emailRe.test(v);
      if (el.tagName === 'TEXTAREA') ok = v.length >= 10;
      el.setAttribute('aria-invalid', ok ? 'false' : 'true');
      var err = document.getElementById(el.getAttribute('aria-describedby'));
      if (err) err.hidden = ok;
      return ok;
    }
    var fields = form.querySelectorAll('input[required], textarea[required]');
    fields.forEach(function (el) {
      el.addEventListener('blur', function () { if (el.value) check(el); });
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid') === 'true') check(el); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      fields.forEach(function (el) { if (!check(el) && !firstBad) firstBad = el; });
      if (firstBad) { firstBad.focus(); status.textContent = ''; return; }
      status.className = 'form-status';
      status.textContent = 'Sending…';
      submit.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { 'Accept': 'application/json' } })
        .then(function (res) {
          if (!res.ok) throw new Error('HTTP ' + res.status);
          status.className = 'form-status ok';
          status.textContent = 'Thanks! Your message was sent.';
          form.reset();
          fields.forEach(function (el) { el.removeAttribute('aria-invalid'); });
        })
        .catch(function () {
          status.className = 'form-status err';
          status.textContent = 'Sorry, your message couldn’t be sent. Please try again in a moment.';
        })
        .then(function () { submit.disabled = false; });
    });
  }
})();
