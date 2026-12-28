/*!
 * CalcBoard showcase — app.js
 * Theme toggle, live-demo tabs and iframe auto-height wiring.
 */
(function () {
  'use strict';

  var root = document.documentElement;
  var THEME_KEY = 'calcboard-theme';
  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  var CALCS = {
    salary: {
      name: 'Take-Home Pay',
      desc: 'Estimate net pay from gross salary, retirement contributions, income tax and social contributions — with a full breakdown.'
    },
    freelance: {
      name: 'Freelance Tax',
      desc: 'Work out how much of every payment to set aside for tax, expenses and slow months — with a safe-to-take-home figure.'
    },
    loan: {
      name: 'Loan & Mortgage',
      desc: 'Monthly payment, total interest, a balance-over-time chart and a full yearly amortization schedule — with optional extra payments.'
    },
    savings: {
      name: 'Savings & Runway',
      desc: 'Project savings growth over time, or switch to Cash runway to see how many months your cash will last.'
    }
  };

  var frame = document.getElementById('demoFrame');
  var wrap = document.getElementById('frameWrap');
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.demo-tab'));
  var browserUrl = document.getElementById('browserUrl');
  var demoDesc = document.getElementById('demoDesc');
  var demoOpen = document.getElementById('demoOpen');
  var themeToggle = document.getElementById('themeToggle');
  var metaTheme = document.querySelector('meta[name="theme-color"]');

  var current = 'salary';

  function getTheme() {
    return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }

  function widgetUrl(calc) {
    return 'widget/index.html?calc=' + encodeURIComponent(calc) + '&embed=1&theme=' + getTheme();
  }

  function applyTheme(theme, persist) {
    root.setAttribute('data-theme', theme);
    if (metaTheme) metaTheme.setAttribute('content', theme === 'dark' ? '#060b15' : '#f5f7fb');
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
      themeToggle.setAttribute('title', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
    }
    if (persist) {
      try { window.localStorage.setItem(THEME_KEY, theme); } catch (e) { /* ignore */ }
    }
  }

  function syncTabs(calc) {
    tabs.forEach(function (tab) {
      var on = tab.getAttribute('data-calc') === calc;
      tab.classList.toggle('is-active', on);
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.setAttribute('tabindex', on ? '0' : '-1');
    });
    if (demoDesc && CALCS[calc]) demoDesc.textContent = CALCS[calc].desc;
    if (browserUrl) browserUrl.textContent = 'calcboard-demo/widget/index.html?calc=' + calc + '&embed=1';
    if (demoOpen) demoOpen.setAttribute('href', widgetUrl(calc));
    if (frame && CALCS[calc]) frame.setAttribute('title', CALCS[calc].name + ' calculator — live demo');
  }

  function loadCalc(calc, dim) {
    if (!CALCS[calc]) calc = 'salary';
    current = calc;
    syncTabs(calc);
    if (wrap && dim) wrap.classList.add('is-loading');
    if (frame) frame.src = widgetUrl(calc);
  }

  /* ---- tabs ---- */
  tabs.forEach(function (tab, index) {
    tab.addEventListener('click', function () {
      var calc = tab.getAttribute('data-calc');
      if (calc !== current) loadCalc(calc, true);
    });
    tab.addEventListener('keydown', function (event) {
      var key = event.key;
      var next = -1;
      if (key === 'ArrowRight' || key === 'ArrowDown') next = (index + 1) % tabs.length;
      else if (key === 'ArrowLeft' || key === 'ArrowUp') next = (index - 1 + tabs.length) % tabs.length;
      else if (key === 'Home') next = 0;
      else if (key === 'End') next = tabs.length - 1;
      if (next < 0) return;
      event.preventDefault();
      tabs[next].focus();
      var calc = tabs[next].getAttribute('data-calc');
      if (calc !== current) loadCalc(calc, true);
    });
  });

  /* ---- iframe auto-height (the widget posts { type: 'fincalc:resize', height }) ---- */
  window.addEventListener('message', function (event) {
    if (!frame || event.source !== frame.contentWindow) return;
    var data = event.data;
    if (!data || data.type !== 'fincalc:resize') return;
    var h = Math.ceil(Number(data.height));
    if (!isFinite(h) || h <= 0) return;
    h = Math.max(360, Math.min(6000, h));
    frame.style.height = h + 'px';
    if (wrap) wrap.classList.remove('is-loading');
  });

  if (frame) {
    frame.addEventListener('load', function () {
      injectWidgetFont();
      /* safety: never leave the frame dimmed if a resize message is missed */
      window.setTimeout(function () {
        if (wrap) wrap.classList.remove('is-loading');
      }, 700);
    });
  }

  /*
   * The widget's stylesheet already asks for "Inter" first. The showcase ships
   * Inter as a self-hosted file, so the same-origin demo frame picks it up too
   * (no files inside /widget/ are changed).
   */
  function injectWidgetFont() {
    try {
      var doc = frame.contentDocument;
      if (!doc || !doc.head || doc.getElementById('calcboard-font')) return;
      var style = doc.createElement('style');
      style.id = 'calcboard-font';
      style.textContent = '@font-face{font-family:"Inter";src:url("../fonts/Inter-Variable.ttf") format("truetype");font-weight:100 900;font-style:normal;font-display:swap;}';
      doc.head.appendChild(style);
    } catch (e) { /* cross-origin frame — fall back to the system font */ }
  }

  /* ---- theme ---- */
  applyTheme(getTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      var next = getTheme() === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      if (frame) frame.src = widgetUrl(current);
    });
  }

  if (mq) {
    var onChange = function () {
      var saved = null;
      try { saved = window.localStorage.getItem(THEME_KEY); } catch (e) { saved = null; }
      if (saved === 'light' || saved === 'dark') return;
      applyTheme(mq.matches ? 'dark' : 'light', false);
      if (frame) frame.src = widgetUrl(current);
    };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else if (mq.addListener) mq.addListener(onChange);
  }

  /* ---- boot ---- */
  syncTabs(current);
  if (frame && frame.getAttribute('src').indexOf('theme=' + getTheme()) === -1) {
    frame.src = widgetUrl(current);
  } else {
    try {
      if (frame && frame.contentDocument && frame.contentDocument.readyState === 'complete') injectWidgetFont();
    } catch (e) { /* ignore */ }
  }
})();
