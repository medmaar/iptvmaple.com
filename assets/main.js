// IPTV Maple — site scripts
(function () {
  // Prices in CAD, before tax. Edit here to change every price on the site.
  // Keys: number of devices -> { months: price }
  var PRICES = {
    1:  { 1: 9,  3: 29,  6: 39,  12: 49 },
    2:  { 1: 18, 3: 50,  6: 69,  12: 89 },
    3:  { 1: 27, 3: 75,  6: 105, 12: 135 },
    4:  { 1: 36, 3: 99,  6: 140, 12: 180 },
    5:  { 1: 45, 3: 120, 6: 175, 12: 225 },
    6:  { 1: 54, 3: 144, 6: 210, 12: 270 },
    7:  { 1: 63, 3: 168, 6: 245, 12: 315 },
    8:  { 1: 72, 3: 192, 6: 280, 12: 360 },
    9:  { 1: 81, 3: 216, 6: 315, 12: 405 },
    10: { 1: 90, 3: 240, 6: 350, 12: 450 }
  };

  // Mobile menu
  var header = document.querySelector('.site-header');
  var toggle = document.querySelector('.menu-toggle');
  if (toggle && header) {
    toggle.addEventListener('click', function () {
      var open = header.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    header.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { header.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); });
    });
  }

  // Pricing: device tabs
  var tabs = document.querySelectorAll('.device-tabs button');
  function renderPlans(devices) {
    document.querySelectorAll('.plan[data-months]').forEach(function (plan) {
      var m = +plan.getAttribute('data-months');
      var price = PRICES[devices][m];
      plan.querySelector('.amt').textContent = price;
      var pm = plan.querySelector('.per-month');
      if (pm) {
        var save = Math.round((1 - price / (PRICES[devices][1] * m)) * 100);
        pm.textContent = m > 1 ? '$' + (price / m).toFixed(2) + ' a month' + (save > 0 ? ' · save ' + save + '%' : '') : 'Billed monthly, cancel anytime';
      }
      var pd = plan.querySelector('.plan-devices');
      if (pd) pd.textContent = devices + (devices > 1 ? ' devices' : ' device') + ' at once';
      var amt = plan.querySelector('.amt');
      amt.classList.remove('bump'); void amt.offsetWidth; amt.classList.add('bump');
      var link = plan.querySelector('a.btn');
      if (link) link.href = 'free-trial.html?plan=' + m + 'm&devices=' + devices + '#order';
    });
  }
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) { b.setAttribute('aria-selected', 'false'); });
      btn.setAttribute('aria-selected', 'true');
      renderPlans(+btn.getAttribute('data-devices'));
    });
  });
  if (tabs.length) renderPlans(1);

  // Order / trial form: prefill from URL and open an email draft on submit
  var form = document.querySelector('form[data-mailto]');
  if (form) {
    var params = new URLSearchParams(location.search);
    var planSel = form.querySelector('[name=plan]');
    var devSel = form.querySelector('[name=devices]');
    if (params.get('plan') && planSel) planSel.value = params.get('plan');
    if (params.get('devices') && devSel) devSel.value = params.get('devices');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var data = new FormData(form);
      var lines = [];
      data.forEach(function (v, k) { lines.push(k.charAt(0).toUpperCase() + k.slice(1) + ': ' + v); });
      var subject = form.getAttribute('data-subject') || 'IPTV Maple request';
      var planLabel = planSel ? planSel.options[planSel.selectedIndex].text : '';
      if (planLabel) subject += ' – ' + planLabel;
      window.location.href = 'mailto:' + form.getAttribute('data-mailto') +
        '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      var msg = form.querySelector('.form-msg');
      if (msg) msg.textContent = 'Your email app should open with your request filled in. Press send and we will reply shortly.';
    });
  }

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shadow on scroll
  if (header) {
    var onScroll = function () { header.classList.toggle('scrolled', window.scrollY > 10); };
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  }

  // Reveal on scroll
  if ('IntersectionObserver' in window && !reduce) {
    var sel = '.section-head, .plan, .step, .cmp, .card, .why, .region, .faq details, .reseller, .cta-band, .sport-cta, .sport-list > div, .stat, .form, .contact-list li, .prose > *';
    var els = document.querySelectorAll(sel);
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) {
      var sibs = el.parentElement ? Array.prototype.indexOf.call(el.parentElement.children, el) : 0;
      el.style.setProperty('--d', (Math.min(sibs, 6) * 70) + 'ms');
      el.classList.add('reveal'); io.observe(el);
    });
  }

  // Count-up stats
  var counters = document.querySelectorAll('[data-count]');
  if (counters.length && 'IntersectionObserver' in window && !reduce) {
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target, end = +el.getAttribute('data-count'), pre = el.getAttribute('data-prefix') || '', suf = el.getAttribute('data-suffix') || '';
        var t0 = null;
        var step = function (t) {
          if (!t0) t0 = t;
          var k = Math.min((t - t0) / 1400, 1), e = 1 - Math.pow(1 - k, 3);
          el.textContent = pre + Math.round(end * e).toLocaleString('en-CA') + suf;
          if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step); co.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (c) { co.observe(c); });
  }

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
