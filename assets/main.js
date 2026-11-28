// IPTV Maple — site scripts
(function () {
  // Prices in CAD, before tax. Edit here to change every price on the site.
  // Keys: number of devices -> { months: price }
  var PRICES = {
    1: { 1: 18, 3: 39, 6: 59, 12: 89 },
    2: { 1: 28, 3: 59, 6: 89, 12: 139 },
    3: { 1: 38, 3: 79, 6: 119, 12: 179 },
    4: { 1: 48, 3: 99, 6: 149, 12: 219 }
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
      if (pm) pm.textContent = m > 1 ? 'That is $' + (price / m).toFixed(2) + ' a month' : 'Billed monthly, cancel anytime';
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

  // Footer year
  document.querySelectorAll('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();
