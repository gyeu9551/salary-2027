/*!
 * FinCalc — Financial Calculator Widget Pack v1.0
 * assets/js/app.js
 *
 * UI wiring: reads config.js, binds the forms, renders results, donut charts
 * and SVG line/area charts. All numbers come from assets/js/calculators.js.
 */
(function () {
  'use strict';

  var FC = window.FinCalc;
  var RAW = window.FINCALC_CONFIG || {};

  /* ------------------------------------------------------------------ *
   *  Config (deep-merged with safe defaults)
   * ------------------------------------------------------------------ */

  var BUILTIN = {
    brandName: 'FinCalc',
    tagline: 'Financial Calculator Pack',
    showBrand: true,
    accent: '#2563eb',
    currency: 'USD',
    locale: 'en-US',
    currencySymbol: '',
    theme: 'auto',
    showThemeToggle: true,
    defaultCalc: 'salary',
    showDisclaimer: true,
    calculators: { salary: true, freelance: true, loan: true, savings: true },
    defaults: {
      salary: { annualSalary: 75000, bonus: 5000, retirementPct: 6, taxRate: 18, socialRate: 7.65, payFrequency: 'monthly' },
      freelance: { monthlyIncome: 8000, expensePct: 15, fixedExpenses: 300, taxRate: 25, bufferRate: 10 },
      loan: { amount: 320000, annualRate: 6.5, years: 30, extraMonthly: 0 },
      savings: { startingBalance: 10000, monthlyContribution: 600, annualReturn: 7, years: 10 },
      runway: { cashOnHand: 25000, monthlyExpenses: 4200, monthlyIncome: 1500 }
    }
  };

  function mergeConfig(base, override) {
    var out = {};
    var key;
    for (key in base) if (Object.prototype.hasOwnProperty.call(base, key)) out[key] = base[key];
    for (key in override) {
      if (Object.prototype.hasOwnProperty.call(override, key) && override[key] !== undefined) {
        var b = base[key];
        var o = override[key];
        if (b && typeof b === 'object' && !Array.isArray(b) && o && typeof o === 'object' && !Array.isArray(o)) {
          out[key] = mergeConfig(b, o);
        } else {
          out[key] = o;
        }
      }
    }
    return out;
  }

  var CONFIG = mergeConfig(BUILTIN, RAW);

  var CALC_ORDER = ['salary', 'freelance', 'loan', 'savings'];
  var CALC_KEYS = {
    salary: 'salary',
    freelance: 'freelance',
    loan: 'loan',
    savings: 'savings'
  };
  var PAGES = {
    salary: {
      eyebrow: 'Salary calculator',
      title: 'Take-Home Pay Calculator',
      sub: 'Estimate your net pay from gross salary, taxes, and retirement contributions.'
    },
    freelance: {
      eyebrow: 'Freelance calculator',
      title: 'Freelance Tax Set-Aside Calculator',
      sub: 'Work out how much of every payment to hold back for taxes, slow months, and business costs.'
    },
    loan: {
      eyebrow: 'Loan calculator',
      title: 'Loan & Mortgage Amortization Calculator',
      sub: 'See your monthly payment, total interest, payoff time, and a full amortization schedule.'
    },
    savings: {
      eyebrow: 'Savings & cash runway',
      title: 'Savings & Cash Runway Calculator',
      sub: 'Project how your savings grow over time, or how many months your cash will last.'
    }
  };

  var COLORS = {
    accent: 'var(--accent)',
    amber: '#f59e0b',
    teal: '#14b8a6',
    violet: '#8b5cf6',
    slate: '#94a3b8',
    blue: '#3b82f6'
  };

  /* ------------------------------------------------------------------ *
   *  Small DOM helpers
   * ------------------------------------------------------------------ */

  function $(id) {
    return document.getElementById(id);
  }

  function all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function queryParam(name) {
    try {
      return new URLSearchParams(window.location.search).get(name);
    } catch (err) {
      var m = new RegExp('[?&]' + name + '=([^&]*)').exec(window.location.search);
      return m ? decodeURIComponent(m[1].replace(/\+/g, ' ')) : null;
    }
  }

  var params = {
    calc: queryParam('calc'),
    embed: queryParam('embed') === '1' || queryParam('embed') === 'true',
    theme: queryParam('theme')
  };

  var currentCalc = 'salary';
  var savingsMode = 'savings';

  /* ------------------------------------------------------------------ *
   *  Currency / number formatting bound to config
   * ------------------------------------------------------------------ */

  function currencyAffix() {
    if (CONFIG.currencySymbol) return CONFIG.currencySymbol;
    try {
      var parts = new Intl.NumberFormat(CONFIG.locale, {
        style: 'currency',
        currency: CONFIG.currency
      }).formatToParts(0);
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].type === 'currency') return parts[i].value;
      }
    } catch (err) { /* fall through */ }
    return '$';
  }

  var AFFIX = currencyAffix();

  function money(value, decimals) {
    return FC.formatMoney(value, {
      currency: CONFIG.currency,
      locale: CONFIG.locale,
      symbol: CONFIG.currencySymbol || '',
      decimals: decimals === undefined ? 0 : decimals
    });
  }

  function pct(value, decimals) {
    return FC.formatPercent(value, {
      locale: CONFIG.locale,
      decimals: decimals === undefined ? 1 : decimals
    });
  }

  function trimNum(value) {
    var n = Number(value);
    if (!isFinite(n)) return '0';
    return String(Math.round(n * 100) / 100);
  }

  function compactMoney(value) {
    var abs = Math.abs(Number(value) || 0);
    var sign = value < 0 ? '-' : '';
    try {
      if (CONFIG.currencySymbol) {
        var plain = new Intl.NumberFormat(CONFIG.locale, { notation: 'compact', maximumFractionDigits: 1 }).format(abs);
        return sign + CONFIG.currencySymbol + plain;
      }
      return new Intl.NumberFormat(CONFIG.locale, {
        style: 'currency',
        currency: CONFIG.currency,
        notation: 'compact',
        maximumFractionDigits: 1
      }).format(value);
    } catch (err) {
      return sign + AFFIX + abs;
    }
  }

  function monthYear(date) {
    try {
      return new Intl.DateTimeFormat(CONFIG.locale, { month: 'short', year: 'numeric' }).format(date);
    } catch (err) {
      return date.toLocaleDateString();
    }
  }

  function payoffText(months) {
    var y = Math.floor(months / 12);
    var m = months % 12;
    if (y && m) return y + ' yr ' + m + ' mo';
    if (y) return y + (y === 1 ? ' year' : ' years');
    return m + ' month' + (m === 1 ? '' : 's');
  }

  function yearTick(month) {
    var y = Math.round((month / 12) * 10) / 10;
    return (y % 1 === 0 ? y : y.toFixed(1)) + 'y';
  }

  function monthTick(month) {
    return (month % 1 === 0 ? month : month.toFixed(1)) + 'mo';
  }

  /* ------------------------------------------------------------------ *
   *  Reading inputs & defaults
   * ------------------------------------------------------------------ */

  function readInputs(calc) {
    var out = {};
    all('[data-calc-input="' + calc + '"]').forEach(function (el) {
      var field = el.getAttribute('data-field');
      if (el.tagName === 'SELECT') {
        out[field] = el.value;
      } else {
        var v = parseFloat(el.value);
        out[field] = isFinite(v) ? v : 0;
      }
    });
    return out;
  }

  function applyDefaults(calc) {
    var d = CONFIG.defaults[calc] || {};
    all('[data-calc-input="' + calc + '"]').forEach(function (el) {
      var field = el.getAttribute('data-field');
      if (d[field] !== undefined) el.value = d[field];
    });
  }

  function applyAllDefaults() {
    CALC_ORDER.forEach(applyDefaults);
    applyDefaults('runway');
  }

  /* ------------------------------------------------------------------ *
   *  Donut + legend
   * ------------------------------------------------------------------ */

  function buildDonut(el, segments, centerValue, centerCaption) {
    if (!el) return;
    var total = 0;
    segments.forEach(function (s) { if (s.value > 0) total += s.value; });

    var R = 54;
    var C = 2 * Math.PI * R;
    var offset = 0;
    var parts = [];

    parts.push('<svg viewBox="0 0 144 144" role="img" aria-label="Breakdown chart">');
    parts.push('<circle class="donut-track" cx="72" cy="72" r="' + R + '"/>');

    if (total > 0) {
      segments.forEach(function (s) {
        if (!(s.value > 0)) return;
        var len = (s.value / total) * C;
        parts.push(
          '<circle class="donut-seg" cx="72" cy="72" r="' + R + '" stroke="' + s.color + '" ' +
          'stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" ' +
          'stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 72 72)"/>'
        );
        offset += len;
      });
    }

    parts.push('<text class="donut-value" x="72" y="70" text-anchor="middle">' + centerValue + '</text>');
    parts.push('<text class="donut-caption" x="72" y="87" text-anchor="middle">' + centerCaption + '</text>');
    parts.push('</svg>');
    el.innerHTML = parts.join('');
  }

  function buildLegend(el, entries) {
    if (!el) return;
    el.innerHTML = entries.map(function (e) {
      return '<li><span class="legend-dot" style="background:' + e.color + '"></span>' +
        '<span class="legend-name">' + e.name + '</span>' +
        '<span class="legend-val">' + pct(e.value, 1) + '</span></li>';
    }).join('');
  }

  function setRows(el, rows) {
    if (!el) return;
    el.innerHTML = rows.map(function (r) {
      return '<div class="row' + (r[2] ? ' ' + r[2] : '') + '"><dt>' + r[0] + '</dt><dd>' + r[1] + '</dd></div>';
    }).join('');
  }

  /* ------------------------------------------------------------------ *
   *  SVG line / area chart
   * ------------------------------------------------------------------ */

  function sample(points, maxPoints) {
    if (points.length <= maxPoints) return points;
    var out = [];
    var step = (points.length - 1) / (maxPoints - 1);
    for (var i = 0; i < maxPoints; i++) out.push(points[Math.round(i * step)]);
    return out;
  }

  function renderLineChart(el, data, opts) {
    if (!el) return;
    opts = opts || {};
    if (!data || data.length < 2) {
      el.innerHTML = '';
      return;
    }

    var W = 460, H = 196;
    var padL = 46, padR = 12, padT = 12, padB = 26;
    var plotW = W - padL - padR;
    var plotH = H - padT - padB;

    var xMin = data[0].x;
    var xMax = data[data.length - 1].x;
    if (xMax <= xMin) xMax = xMin + 1;

    var yMin = 0;
    var yMaxRaw = 0;
    data.forEach(function (d) {
      if (d.y > yMaxRaw) yMaxRaw = d.y;
      if (d.y < yMin) yMin = d.y;
    });
    var yMax = yMaxRaw > yMin ? yMaxRaw * 1.08 : yMin + 1;

    function sx(x) {
      return padL + ((x - xMin) / (xMax - xMin)) * plotW;
    }
    function sy(y) {
      return padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
    }

    var gradId = 'grad-' + (el.id || 'chart');
    var parts = [];
    parts.push('<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + (opts.label || 'Projection chart') + '">');
    parts.push('<defs><linearGradient id="' + gradId + '" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" class="chart-area-top"/><stop offset="100%" class="chart-area-bottom"/></linearGradient></defs>');

    /* horizontal grid + y labels */
    var GRID = 4;
    for (var i = 0; i <= GRID; i++) {
      var gy = yMin + (yMax - yMin) * (i / GRID);
      var py = sy(gy);
      parts.push('<line class="chart-grid-line" x1="' + padL + '" y1="' + py.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + py.toFixed(1) + '"/>');
      parts.push('<text class="chart-axis-label" x="' + (padL - 8) + '" y="' + (py + 3.2).toFixed(1) + '" text-anchor="end">' + compactMoney(gy) + '</text>');
    }

    /* x labels */
    var XT = 4;
    for (var j = 0; j <= XT; j++) {
      var tx = xMin + (xMax - xMin) * (j / XT);
      var px = sx(tx);
      var anchor = j === 0 ? 'start' : (j === XT ? 'end' : 'middle');
      parts.push('<text class="chart-axis-label" x="' + px.toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + anchor + '">' + opts.xLabel(tx) + '</text>');
    }

    /* line + area */
    var pts = sample(data, 160);
    var line = pts.map(function (d, idx) {
      return (idx === 0 ? 'M' : 'L') + sx(d.x).toFixed(1) + ' ' + sy(d.y).toFixed(1);
    }).join(' ');

    var baseY = sy(yMin).toFixed(1);
    var area = line +
      ' L ' + sx(pts[pts.length - 1].x).toFixed(1) + ' ' + baseY +
      ' L ' + sx(pts[0].x).toFixed(1) + ' ' + baseY + ' Z';

    parts.push('<path d="' + area + '" fill="url(#' + gradId + ')"/>');
    parts.push('<path class="chart-line" d="' + line + '"/>');

    var last = pts[pts.length - 1];
    parts.push('<circle class="chart-dot" cx="' + sx(last.x).toFixed(1) + '" cy="' + sy(last.y).toFixed(1) + '" r="4"/>');
    parts.push('</svg>');
    el.innerHTML = parts.join('');
  }

  /* ------------------------------------------------------------------ *
   *  1) Salary
   * ------------------------------------------------------------------ */

  function renderSalary() {
    var input = readInputs('salary');
    var r = FC.calcSalary(input);

    $('salary-net-monthly').textContent = money(r.netMonthly);
    var freqWords = { monthly: 'monthly', semimonthly: 'semi-monthly', biweekly: 'bi-weekly', weekly: 'weekly', annual: 'annual' };
    $('salary-net-annual').textContent = money(r.netAnnual) + ' per year · ' +
      pct(r.takeHomePct, 1) + ' of gross pay';

    buildDonut($('salary-donut'), [
      { name: 'Net pay', value: r.breakdown.net, color: COLORS.accent },
      { name: 'Income tax', value: r.breakdown.tax, color: COLORS.amber },
      { name: 'Social contributions', value: r.breakdown.social, color: COLORS.violet },
      { name: 'Retirement', value: r.breakdown.retirement, color: COLORS.teal }
    ], pct(r.takeHomePct, 0), 'Take-home');

    buildLegend($('salary-legend'), [
      { name: 'Net pay', value: r.breakdown.net, color: COLORS.accent },
      { name: 'Income tax', value: r.breakdown.tax, color: COLORS.amber },
      { name: 'Social contributions', value: r.breakdown.social, color: COLORS.violet },
      { name: 'Retirement', value: r.breakdown.retirement, color: COLORS.teal }
    ]);

    var freqLabel = r.payFrequency === 'annual'
      ? 'annual'
      : (r.periodsPerYear + '×/yr, ' + freqWords[r.payFrequency]);

    setRows($('salary-rows'), [
      ['Gross annual pay', money(r.grossAnnual)],
      ['Retirement contribution (' + trimNum(input.retirementPct) + '% pre-tax)', '−' + money(r.retirement)],
      ['Taxable income', money(r.taxableIncome)],
      ['Income tax (' + trimNum(input.taxRate) + '%)', '−' + money(r.incomeTax)],
      ['Social contributions (' + trimNum(input.socialRate) + '%)', '−' + money(r.social)],
      ['Net annual pay', money(r.netAnnual), 'total'],
      ['Net per paycheck · ' + freqLabel, money(r.netPerPaycheck, 2)]
    ]);
  }

  /* ------------------------------------------------------------------ *
   *  2) Freelance
   * ------------------------------------------------------------------ */

  function renderFreelance() {
    var input = readInputs('freelance');
    var r = FC.calcFreelance(input);

    $('freelance-takehome').textContent = money(r.takeHome);
    $('freelance-takehome-annual').textContent = money(r.annualTakeHome) + ' per year · ' +
      pct(r.effectiveSetAsidePct, 1) + ' of income set aside';

    $('freelance-callout').innerHTML = 'Set aside <strong>' + money(r.setAsidePer1000, 2) +
      '</strong> for every ' + AFFIX + '1,000 you invoice';

    buildDonut($('freelance-donut'), [
      { name: 'Take-home', value: r.breakdown.takeHome, color: COLORS.accent },
      { name: 'Tax set-aside', value: r.breakdown.tax, color: COLORS.amber },
      { name: 'Safety buffer', value: r.breakdown.buffer, color: COLORS.teal },
      { name: 'Business expenses', value: r.breakdown.expenses, color: COLORS.slate }
    ], pct(r.breakdown.takeHome, 0), 'Take-home');

    buildLegend($('freelance-legend'), [
      { name: 'Take-home', value: r.breakdown.takeHome, color: COLORS.accent },
      { name: 'Tax set-aside', value: r.breakdown.tax, color: COLORS.amber },
      { name: 'Safety buffer', value: r.breakdown.buffer, color: COLORS.teal },
      { name: 'Business expenses', value: r.breakdown.expenses, color: COLORS.slate }
    ]);

    setRows($('freelance-rows'), [
      ['Monthly income', money(r.monthlyIncome)],
      ['Business expenses (' + trimNum(input.expensePct) + '% + fixed)', '−' + money(r.expenses)],
      ['Net business income', money(r.netIncome)],
      ['Tax set-aside (' + trimNum(input.taxRate) + '%)', '−' + money(r.tax)],
      ['Safety buffer (' + trimNum(input.bufferRate) + '%)', '−' + money(r.buffer)],
      ['Quarterly tax reserve', money(r.quarterlyTaxReserve)],
      ['Annual take-home', money(r.annualTakeHome), 'total']
    ]);
  }

  /* ------------------------------------------------------------------ *
   *  3) Loan
   * ------------------------------------------------------------------ */

  function renderLoan() {
    var input = readInputs('loan');
    var r = FC.calcLoan(input);

    $('loan-payment').textContent = money(r.monthlyPayment, 2);

    if (r.principal <= 0 || r.termMonths <= 0) {
      $('loan-payment-sub').textContent = 'Enter a loan amount and term';
    } else if (r.extraMonthly > 0) {
      $('loan-payment-sub').textContent = money(r.monthlyOutOfPocket, 2) + ' per month incl. ' +
        money(r.extraMonthly, 2) + ' extra principal';
    } else {
      $('loan-payment-sub').textContent = r.termMonths + ' monthly payments · ' + money(r.totalPaid) + ' total';
    }

    var savedNote = $('loan-saved-note');
    if (r.extraMonthly > 0 && r.interestSaved > 0.5 && r.monthsSaved > 0) {
      savedNote.hidden = false;
      savedNote.innerHTML = 'Pays off <strong>' + payoffText(r.monthsSaved) +
        '</strong> earlier and saves <strong>' + money(r.interestSaved) + '</strong> in interest';
    } else if (r.extraMonthly > 0 && r.interestSaved > 0.5) {
      savedNote.hidden = false;
      savedNote.innerHTML = 'Extra payments save <strong>' + money(r.interestSaved) + '</strong> in interest';
    } else {
      savedNote.hidden = true;
      savedNote.innerHTML = '';
    }

    buildDonut($('loan-donut'), [
      { name: 'Principal', value: r.principalPct, color: COLORS.accent },
      { name: 'Interest', value: r.interestPct, color: COLORS.amber }
    ], pct(r.principalPct, 0), 'Principal');

    buildLegend($('loan-legend'), [
      { name: 'Principal', value: r.principalPct, color: COLORS.accent },
      { name: 'Interest', value: r.interestPct, color: COLORS.amber }
    ]);

    var rows = [
      ['Loan amount', money(r.principal)],
      ['Total interest', money(r.totalInterest, 2)],
      ['Total cost (principal + interest)', money(r.totalPaid, 2), 'total'],
      ['Payoff time', payoffText(r.payoffMonths)],
      ['Total payments', r.payoffMonths + ' monthly payments']
    ];
    if (r.extraMonthly > 0) {
      rows.push(['Interest saved by extra payments', money(r.interestSaved, 2), 'is-good']);
    }
    setRows($('loan-rows'), rows);

    renderLineChart($('loan-chart'), r.series.map(function (p) {
      return { x: p.month, y: p.balance };
    }), {
      label: 'Loan balance over time',
      xLabel: yearTick
    });

    var tbody = $('loan-schedule-body');
    if (r.schedule.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--text-3);padding:22px">Enter a loan amount and term to see the schedule.</td></tr>';
    } else {
      tbody.innerHTML = r.schedule.map(function (row) {
        return '<tr><td>Year ' + row.year + '</td>' +
          '<td class="num">' + money(row.principal, 2) + '</td>' +
          '<td class="num">' + money(row.interest, 2) + '</td>' +
          '<td class="num">' + money(row.balance, 2) + '</td></tr>';
      }).join('');
    }
  }

  /* ------------------------------------------------------------------ *
   *  4) Savings & Runway
   * ------------------------------------------------------------------ */

  function renderSavings() {
    var s = readInputs('savings');
    var sr = FC.calcSavings(s);

    $('savings-final').textContent = money(sr.finalValue);
    $('savings-final-sub').textContent = 'After ' + trimNum(sr.years) + ' ' + (sr.years === 1 ? 'year' : 'years') +
      ' at ' + trimNum(sr.annualReturn) + '% annual return';

    renderLineChart($('savings-chart'), sr.series.map(function (p) {
      return { x: p.month, y: p.balance };
    }), {
      label: 'Savings projection chart',
      xLabel: yearTick
    });

    setRows($('savings-rows'), [
      ['Starting balance', money(sr.startingBalance)],
      ['Total monthly contributions', money(sr.totalContributed)],
      ['Total invested (start + contributions)', money(sr.totalInvested), 'total'],
      ['Interest earned', money(sr.interestEarned), sr.interestEarned >= 0 ? 'is-good' : 'is-bad'],
      ['Growth vs. invested', pct(sr.growthPct, 1)]
    ]);

    /* ---- runway mode ---- */
    var rw = readInputs('runway');
    rw.now = new Date();
    var rr = FC.calcRunway(rw);

    var big = $('runway-big');
    var sub = $('runway-sub');
    var callout = $('runway-callout');

    if (rr.sustainable) {
      big.textContent = 'Unlimited';
      big.classList.add('is-text');
      if (rr.monthlySurplus > 0) {
        sub.textContent = 'Income covers expenses — you add ' + money(rr.monthlySurplus) + ' to savings each month';
      } else {
        sub.textContent = 'Income exactly covers expenses — savings stay flat';
      }
      callout.hidden = true;
      callout.innerHTML = '';
    } else {
      big.classList.remove('is-text');
      if (rr.months >= 24) {
        big.textContent = (rr.months / 12).toFixed(1) + ' years';
      } else if (rr.months >= 1) {
        big.textContent = rr.months.toFixed(1) + ' months';
      } else if (rr.months > 0) {
        big.textContent = Math.max(1, Math.round(rr.months * 30.44)) + ' days';
      } else {
        big.textContent = '0 months';
      }

      if (rr.months > 0 && rr.runwayDate) {
        sub.textContent = 'Cash lasts until ' + monthYear(rr.runwayDate);
      } else {
        sub.textContent = 'Cash is already depleted';
      }

      if (rr.months > 0 && rr.months < 12) {
        var gapPerMonth = rr.monthlyBurn - rr.cashOnHand / 12;
        var extraCash = rr.monthlyBurn * 12 - rr.cashOnHand;
        callout.hidden = false;
        callout.innerHTML = 'To stretch runway to 12 months: cut burn by <strong>' + money(gapPerMonth) +
          '/mo</strong> or add <strong>' + money(extraCash) + '</strong> in cash.';
      } else {
        callout.hidden = true;
        callout.innerHTML = '';
      }
    }

    var runwaySeries = (!rr.sustainable && rr.cashOnHand <= 0) ? [] : rr.series.map(function (p) {
      return { x: p.month, y: p.balance };
    });
    renderLineChart($('runway-chart'), runwaySeries, {
      label: 'Cash runway chart',
      xLabel: monthTick
    });

    if (rr.sustainable) {
      setRows($('runway-rows'), [
        ['Cash on hand', money(rr.cashOnHand)],
        ['Monthly expenses', money(rr.monthlyExpenses)],
        ['Monthly income', money(rr.monthlyIncome)],
        ['Monthly surplus', money(rr.monthlySurplus), 'is-good'],
        ['Projected cash in 12 months', money(rr.cashOnHand + rr.monthlySurplus * 12), 'total']
      ]);
    } else {
      var safeBurn = rr.cashOnHand / 12;
      setRows($('runway-rows'), [
        ['Cash on hand', money(rr.cashOnHand)],
        ['Monthly expenses', money(rr.monthlyExpenses)],
        ['Monthly income', money(rr.monthlyIncome)],
        ['Monthly burn (expenses − income)', money(rr.monthlyBurn)],
        ['Runway in weeks', FC.formatNumber(rr.months * 4.345, { locale: CONFIG.locale, decimals: 0 }) + ' weeks'],
        ['Burn rate to last 12 months', money(safeBurn) + '/mo', rr.monthlyBurn <= safeBurn ? 'is-good' : 'total']
      ]);
    }
  }

  /* ------------------------------------------------------------------ *
   *  Navigation, theme, reset
   * ------------------------------------------------------------------ */

  function enabledCalcs() {
    return CALC_ORDER.filter(function (k) {
      return CONFIG.calculators[k] !== false;
    });
  }

  function selectCalc(key) {
    if (enabledCalcs().indexOf(key) === -1) return;
    currentCalc = key;

    all('.nav-item').forEach(function (btn) {
      var on = btn.getAttribute('data-calc') === key;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-current', on ? 'page' : 'false');
    });

    all('.calc-view').forEach(function (view) {
      view.hidden = view.getAttribute('data-view') !== key;
    });

    var page = PAGES[key];
    if (page) {
      $('pageEyebrow').textContent = page.eyebrow;
      $('pageTitle').textContent = page.title;
      $('pageSub').textContent = page.sub;
      document.title = page.title + ' — ' + CONFIG.brandName;
    }

    renderFor(key);
    scheduleHeightPost();
  }

  function renderFor(key) {
    if (key === 'salary') renderSalary();
    else if (key === 'freelance') renderFreelance();
    else if (key === 'loan') renderLoan();
    else if (key === 'savings' || key === 'runway') renderSavings();
  }

  function renderAll() {
    renderSalary();
    renderFreelance();
    renderLoan();
    renderSavings();
  }

  function setSavingsMode(mode) {
    savingsMode = mode === 'runway' ? 'runway' : 'savings';
    all('[data-savings-mode]').forEach(function (btn) {
      var on = btn.getAttribute('data-savings-mode') === savingsMode;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    all('[data-savings-panel]').forEach(function (panel) {
      panel.hidden = panel.getAttribute('data-savings-panel') !== savingsMode;
    });
    all('[data-savings-result]').forEach(function (card) {
      card.hidden = card.getAttribute('data-savings-result') !== savingsMode;
    });
    $('savings-form-title').textContent = savingsMode === 'savings' ? 'Projection inputs' : 'Monthly cash flow';
    renderSavings();
    scheduleHeightPost();
  }

  /* ---- theme ---- */

  var mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  var themePref = CONFIG.theme || 'auto';

  function resolveTheme(pref) {
    if (pref === 'dark') return 'dark';
    if (pref === 'light') return 'light';
    return mq && mq.matches ? 'dark' : 'light';
  }

  function applyTheme() {
    document.documentElement.setAttribute('data-theme', resolveTheme(themePref));
  }

  function initTheme() {
    var saved = null;
    try { saved = window.localStorage.getItem('fincalc-theme'); } catch (err) { saved = null; }

    if (params.theme === 'light' || params.theme === 'dark') {
      themePref = params.theme;
    } else if (saved === 'light' || saved === 'dark') {
      themePref = saved;
    }

    applyTheme();

    if (mq) {
      var onChange = function () { if (themePref === 'auto') applyTheme(); };
      if (mq.addEventListener) mq.addEventListener('change', onChange);
      else if (mq.addListener) mq.addListener(onChange);
    }

    var toggle = $('themeToggle');
    if (toggle) {
      toggle.hidden = !CONFIG.showThemeToggle || params.embed;
      toggle.addEventListener('click', function () {
        var next = resolveTheme(themePref) === 'dark' ? 'light' : 'dark';
        themePref = next;
        try { window.localStorage.setItem('fincalc-theme', next); } catch (err) { /* ignore */ }
        applyTheme();
      });
    }
  }

  /* ---- iframe auto-height (embed mode only) ---- */

  var heightTimer = null;

  function postHeightNow() {
    if (!params.embed) return;
    var app = $('app');
    var height = Math.ceil((app ? app.getBoundingClientRect().height : document.body.scrollHeight) + 2);
    try {
      window.parent.postMessage({ type: 'fincalc:resize', height: height }, '*');
    } catch (err) { /* ignore */ }
  }

  function scheduleHeightPost() {
    if (!params.embed) return;
    if (heightTimer) clearTimeout(heightTimer);
    heightTimer = setTimeout(postHeightNow, 60);
  }

  /* ------------------------------------------------------------------ *
   *  Boot
   * ------------------------------------------------------------------ */

  function init() {
    document.documentElement.style.setProperty('--accent', CONFIG.accent);
    document.body.classList.toggle('is-embed', params.embed);
    document.body.classList.toggle('hide-brand', CONFIG.showBrand === false);

    /* brand + tagline */
    all('[data-brand]').forEach(function (el) { el.textContent = CONFIG.brandName; });
    all('[data-tagline]').forEach(function (el) { el.textContent = CONFIG.tagline; });
    all('[data-currency]').forEach(function (el) { el.textContent = AFFIX; });

    /* enabled calculators */
    var enabled = enabledCalcs();
    all('.nav-item').forEach(function (btn) {
      var key = btn.getAttribute('data-calc');
      btn.hidden = enabled.indexOf(key) === -1;
    });
    all('.calc-view').forEach(function (view) {
      var key = view.getAttribute('data-view');
      if (enabled.indexOf(key) === -1) view.hidden = true;
    });
    var chip = document.querySelector('.topbar-chip');
    if (chip && enabled.length > 0) chip.textContent = enabled.length + '-in-1 widget pack';

    /* disclaimer */
    if (CONFIG.showDisclaimer === false) {
      var disc = $('disclaimer');
      if (disc) disc.hidden = true;
    }

    /* theme first so charts/donuts paint with final colors */
    initTheme();

    /* restore defaults (config.js can change every pre-filled value) */
    applyAllDefaults();
    setSavingsMode('savings');

    /* default calculator */
    var initial = params.calc;
    if (!initial || enabled.indexOf(initial) === -1) {
      initial = enabled.indexOf(CONFIG.defaultCalc) !== -1 ? CONFIG.defaultCalc : enabled[0];
    }
    if (!initial) return;

    /* bind calculator nav */
    all('.nav-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectCalc(btn.getAttribute('data-calc'));
      });
    });

    /* bind live inputs */
    all('[data-calc-input]').forEach(function (el) {
      var calc = el.getAttribute('data-calc-input');
      var handler = function () {
        renderFor(calc);
        scheduleHeightPost();
      };
      el.addEventListener('input', handler);
      el.addEventListener('change', handler);
    });

    /* bind reset buttons */
    all('[data-reset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var calc = btn.getAttribute('data-reset');
        applyDefaults(calc);
        if (calc === 'savings') applyDefaults('runway');
        renderFor(calc);
        scheduleHeightPost();
      });
    });

    /* bind savings mode tabs */
    all('[data-savings-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setSavingsMode(btn.getAttribute('data-savings-mode'));
      });
    });

    /* embed mode hides the sidebar, so restrict view to the selected calculator */
    if (params.embed) {
      all('.calc-view').forEach(function (view) {
        view.hidden = view.getAttribute('data-view') !== initial;
      });
    }

    selectCalc(initial);
    renderAll();

    /* observe size for iframe embeds */
    if (params.embed) {
      if (window.ResizeObserver) {
        var ro = new ResizeObserver(scheduleHeightPost);
        ro.observe($('app'));
      }
      window.addEventListener('resize', scheduleHeightPost);
      window.addEventListener('load', postHeightNow);
      scheduleHeightPost();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
