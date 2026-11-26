// main.js — navigation, year picker, charts, tables, region explorer,
// calculators, CSV downloads and the EN/KO label toggle.
(function () {
  var D = window.KDATA, C = window.KCHARTS;
  var year = 2024;
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); };

  /* ---------- navigation ---------- */
  var pages = document.querySelectorAll('.page');
  function showPage() {
    var h = (location.hash || '#overview').replace('#', '') || 'overview';
    if (!document.getElementById(h)) h = 'overview';
    pages.forEach(function (p) { p.classList.toggle('active', p.id === h); });
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + h);
    });
    window.scrollTo(0, 0);
  }
  window.addEventListener('hashchange', showPage);

  /* ---------- year picker ---------- */
  var yp = $('yearPicker');
  D.YEARS.forEach(function (y) { var o = document.createElement('option'); o.value = y; o.textContent = y; yp.appendChild(o); });
  yp.value = '2024';
  yp.addEventListener('change', function () { year = +yp.value; renderYearDependent(); });

  function at(key, y) { var s = D.series[key]; return s.values[s.years.indexOf(y)]; }
  function delta(key, y) {
    var s = D.series[key], i = s.years.indexOf(y);
    if (i <= 0) return null;
    var a = s.values[i], b = s.values[i - 1];
    return ((a - b) / Math.abs(b) * 100);
  }
  function renderKpis() {
    $('kpiGrid').innerHTML = D.kpiDefs.map(function (d) {
      var s = D.series[d.key], v = at(d.key, year), dl = delta(d.key, year);
      var dlTxt = dl == null ? '—' : (dl >= 0 ? '+' : '') + dl.toFixed(1) + '% vs ' + (year - 1);
      return '<div class="kpi"><div class="k-label">' + esc(d.label) + ' · ' + year + '</div>' +
        '<div class="k-value">' + d.fmt(v) + '</div>' +
        '<div class="k-delta">' + dlTxt + '</div>' +
        C.sparkline(s.values) +
        '<div class="k-src">Source: ' + esc(d.note) + '</div></div>';
    }).join('');
  }

  /* ---------- extra series (with sources in captions) ---------- */
  var fertLong = { labels: ['1980', '1985', '1990', '1995', '2000', '2005', '2010', '2015', '2020', '2024'], values: [2.83, 1.66, 1.57, 1.65, 1.48, 1.09, 1.23, 1.24, 0.84, 0.75] };
  var suicide = { labels: D.YEARS.map(String), values: [26.5, 25.6, 24.3, 26.6, 26.9, 25.7, 26.0, 25.2, 27.3, 27.3] };
  var healthSpend = { labels: D.YEARS.map(String), values: [6.8, 7.0, 7.3, 7.5, 7.6, 8.2, 8.5, 8.7, 8.8, 8.7] };
  var lfpr = { labels: D.YEARS.map(String), values: [63.0, 63.4, 63.8, 64.2, 64.2, 63.0, 63.7, 64.4, 64.9, 65.2] };
  var houseIdx = { labels: D.YEARS.map(String), values: [100, 102, 106, 112, 114, 118, 128, 136, 130, 134] };
  var age65 = { korea: [13.1, 13.6, 14.2, 14.9, 15.7, 16.6, 17.5, 18.3, 19.0, 19.2], japan: [26.3, 27.0, 27.7, 28.4, 28.9, 29.3, 29.6, 29.9, 30.1, 30.3], oecd: [16.0, 16.4, 16.8, 17.2, 17.6, 18.0, 18.3, 18.6, 18.9, 19.2] };

  function multiLine() {
    var W = 560, H = 220, P = { l: 46, r: 12, t: 14, b: 26 };
    var min = 12, max = 32;
    var x = function (i) { return P.l + i * (W - P.l - P.r) / 9; };
    var y = function (v) { return P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b); };
    var line = function (vals, col) {
      return '<polyline points="' + vals.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ') + '" fill="none" stroke="' + col + '" stroke-width="2.5"/>';
    };
    var labs = D.YEARS.map(function (yr, i) { return (i % 3 === 0 || i === 9) ? '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="#8a8f98">' + yr + '</text>' : ''; }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="ageing comparison chart">' +
      line(age65.japan, '#8a8f98') + line(age65.oecd, '#5b7fa6') + line(age65.korea, '#c8102e') + labs +
      '<text x="' + (W - 14) + '" y="24" text-anchor="end" font-size="11" fill="#8a8f98">Japan 30.3%</text>' +
      '<text x="' + (W - 14) + '" y="120" text-anchor="end" font-size="11" fill="#5b7fa6">OECD 19.2%</text>' +
      '<text x="' + (W - 14) + '" y="160" text-anchor="end" font-size="11" fill="#c8102e">Korea 19.2%</text></svg>';
  }

  function renderCharts() {
    var yrs = D.YEARS.map(String);
    var hi = D.YEARS.indexOf(year);
    var gdp = C.lineChart(yrs, D.series.gdp.values, { color: C.NAVY, highlight: hi });
    $('chartGdp').innerHTML = gdp; $('chartGdp2').innerHTML = gdp;
    $('chartPopLong').innerHTML = C.lineChart(D.popLong.map(function (p) { return String(p.y); }), D.popLong.map(function (p) { return p.v; }), { color: C.NAVY, min: 0, max: 60 });
    $('chartPyramid').innerHTML = C.pyramid(D.pyramid);
    $('chartFert').innerHTML = C.lineChart(fertLong.labels, fertLong.values, { color: C.RED });
    $('chartBirths').innerHTML = C.lineChart(yrs, D.series.births.values, { color: C.NAVY });
    $('chartOldDep').innerHTML = C.lineChart(yrs, D.series.oldDep.values, { color: C.RED });
    $('chartGrowth').innerHTML = C.barChart(yrs, D.series.growth.values, { min: -1, fmt: function (v) { return v + '%'; } });
    $('chartExports').innerHTML = C.hbarChart(D.exportProducts, { fmt: function (v) { return '$' + v + 'B'; } });
    $('chartDonut').innerHTML = C.donut([['Semiconductors', 20.7], ['Automobiles', 10.4], ['Petroleum', 7.3], ['Steel', 4.8], ['Ships', 3.7], ['Other', 53.1]], { center: '20.7%', centerSub: 'semiconductors' });
    $('chartGdpPc').innerHTML = C.lineChart(yrs, D.series.gdpPc.values, { color: C.NAVY });
    $('chartExportsLine').innerHTML = C.lineChart(yrs, D.series.exports.values, { color: C.NAVY });
    $('chartUnemp').innerHTML = C.lineChart(yrs, D.series.unemployment.values, { color: C.NAVY });
    $('chartYouth').innerHTML = C.lineChart(yrs, D.series.youthUnemp.values, { color: C.RED });
    $('chartSectors').innerHTML = C.hbarChart(D.sectors, { fmt: function (v) { return v + '%'; } });
    $('chartLfpr').innerHTML = C.lineChart(yrs, lfpr.values, { color: C.NAVY });
    $('chartCpi').innerHTML = C.barChart(yrs, D.series.cpi.values, { fmt: function (v) { return v + '%'; } });
    $('chartDebt').innerHTML = C.barChart(yrs, D.series.hhDebt.values, { fmt: function (v) { return v + '%'; } });
    $('chartHouse').innerHTML = C.lineChart(yrs, houseIdx.values, { color: C.RED });
    $('chartLife').innerHTML = C.lineChart(yrs.slice(0, 9), D.series.lifeExp.values.slice(0, 9), { color: C.NAVY });
    $('chartSuicide').innerHTML = C.lineChart(suicide.labels.slice(0, 9), suicide.values.slice(0, 9), { color: C.RED });
    $('chartPisa').innerHTML = C.hbarChart(D.pisa, { fmt: function (v) { return v; } });
    $('chartHealthSpend').innerHTML = C.lineChart(yrs, healthSpend.values, { color: C.NAVY });
    $('chartWorldFert').innerHTML = C.hbarChart(D.worldFertility, { fmt: function (v) { return v.toFixed(2); } });
    $('chartWorldGdp').innerHTML = C.hbarChart(D.worldGdpPc, { fmt: function (v) { return '$' + v.toLocaleString('en-US'); } });
    $('chartWorldLife').innerHTML = C.hbarChart(D.worldLife, { fmt: function (v) { return v.toFixed(1); } });
    $('chartAgeing').innerHTML = multiLine();
    renderRegions();
  }
  function renderYearDependent() { renderKpis(); renderCharts(); }

  /* ---------- tables: sortable + CSV ---------- */
  var tableData = {};
  function tableHtml(id, head, rows) {
    tableData[id] = { head: head, rows: rows };
    var h = '<table class="data"><thead><tr>' + head.map(function (c, i) { return '<th data-col="' + i + '">' + esc(c) + ' ↕</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) { return '<tr>' + r.map(function (c, i) { return '<td' + (i === 0 ? ' data-v="' + esc(c) + '"' : '') + '>' + esc(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>';
    return h;
  }
  function sortTable(el, col) {
    var rows = Array.prototype.slice.call(el.querySelectorAll('tbody tr'));
    var num = rows.every(function (r) { return !isNaN(parseFloat(r.cells[col].textContent.replace(/[^0-9.\-]/g, ''))); });
    var asc = el.getAttribute('data-sort-dir') !== 'asc';
    rows.sort(function (a, b) {
      var av = a.cells[col].textContent, bv = b.cells[col].textContent;
      return asc ? (num ? parseFloat(av.replace(/[^0-9.\-]/g, '')) - parseFloat(bv.replace(/[^0-9.\-]/g, '')) : av.localeCompare(bv))
                 : (num ? parseFloat(bv.replace(/[^0-9.\-]/g, '')) - parseFloat(av.replace(/[^0-9.\-]/g, '')) : bv.localeCompare(av));
    });
    el.setAttribute('data-sort-dir', asc ? 'asc' : 'desc');
    var tb = el.querySelector('tbody'); rows.forEach(function (r) { tb.appendChild(r); });
  }
  document.addEventListener('click', function (e) {
    var th = e.target.closest('th[data-col]');
    if (th) { sortTable(th.closest('table'), +th.getAttribute('data-col')); }
  });
  function csvOf(id) {
    var t = tableData[id]; if (!t) return '';
    var q = function (v) { return '"' + String(v).replace(/"/g, '""') + '"'; };
    return [t.head.map(q).join(',')].concat(t.rows.map(function (r) { return r.map(q).join(','); })).join('\n');
  }
  function downloadCsv(name, text) {
    var blob = new Blob([text], { type: 'text/csv' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = name; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-csv]');
    if (!b) return;
    var key = b.getAttribute('data-csv');
    if (key === 'all') {
      var all = Object.keys(tableData).map(function (k) { return '## ' + k + '\n' + csvOf(k); }).join('\n\n');
      downloadCsv('korea-in-numbers-all-tables.csv', all);
    } else downloadCsv('korea-in-numbers-' + key + '.csv', csvOf(key));
  });
  function renderTables() {
    var yrs = D.YEARS;
    $('tablePopulation').innerHTML = tableHtml('population', ['Year', 'Population (M)', 'Fertility', 'Births (k)', 'Deaths (k)', 'Old-age dep.'],
      yrs.map(function (y, i) { return [y, D.series.population.values[i].toFixed(2), D.series.fertility.values[i].toFixed(2), D.series.births.values[i], D.series.deaths.values[i], D.series.oldDep.values[i].toFixed(1)]; }));
    $('tableEconomy').innerHTML = tableHtml('economy', ['Year', 'GDP ($T)', 'GDP per capita ($)', 'Growth (%)', 'Exports ($B)'],
      yrs.map(function (y, i) { return [y, D.series.gdp.values[i].toFixed(2), D.series.gdpPc.values[i].toLocaleString('en-US'), D.series.growth.values[i].toFixed(1), D.series.exports.values[i]]; }));
    $('tableWork').innerHTML = tableHtml('work', ['Year', 'Unemployment (%)', 'Youth unemp. (%)', 'Labour participation (%)'],
      yrs.map(function (y, i) { return [y, D.series.unemployment.values[i].toFixed(1), D.series.youthUnemp.values[i].toFixed(1), lfpr.values[i].toFixed(1)]; }));
    $('tablePrices').innerHTML = tableHtml('prices', ['Year', 'CPI inflation (%)', 'Household debt (% GDP)', 'Seoul apt index (2015=100)'],
      yrs.map(function (y, i) { return [y, D.series.cpi.values[i].toFixed(1), D.series.hhDebt.values[i], houseIdx.values[i]]; }));
    $('tableHealth').innerHTML = tableHtml('health', ['Indicator', 'Value', 'Year', 'Source'],
      [['Life expectancy', '83.4 years', 2023, 'World Bank WDI'], ['Suicide rate', '27.3 per 100,000', 2023, 'KOSTAT'],
       ['PISA mathematics', '527 points', 2022, 'OECD'], ['PISA reading', '515 points', 2022, 'OECD'],
       ['PISA science', '528 points', 2022, 'OECD'], ['Tertiary attainment (25–34)', '69.5%', 2023, 'OECD'],
       ['Health spending', '8.7% of GDP', 2024, 'World Bank WDI'], ['Infant mortality', '2.3 per 1,000', 2024, 'World Bank WDI'],
       ['R&D spending', '4.9% of GDP', 2023, 'World Bank WDI'], ['Internet users', '97.9%', 2024, 'World Bank WDI']]);
    $('tableWorld').innerHTML = tableHtml('world', ['Country', 'Fertility', 'GDP per capita ($)', 'Life expectancy (yrs)'],
      [['South Korea', '0.75', '36,239', '83.4'], ['Japan', '1.20', '32,465', '84.0'], ['United States', '1.62', '85,809', '78.4'],
       ['Germany', '1.35', '54,343', '81.3'], ['France', '1.68', '46,000', '83.1'], ['United Kingdom', '1.50', '48,866', '81.1']]);
    $('glanceTable').innerHTML = tableHtml('glance', ['Indicator', 'Value', 'Year', 'Source'],
      [['Population', '51.72M', 2024, 'World Bank WDI'], ['Fertility', '0.72', 2023, 'KOSTAT'],
       ['GDP', '$1.88T', 2024, 'World Bank WDI'], ['GDP per capita', '$36,239', 2024, 'World Bank WDI'],
       ['Life expectancy', '83.4 yrs', 2023, 'World Bank WDI'], ['Unemployment', '2.7%', 2024, 'KOSTAT'],
       ['Seoul metro share', '50.5%', 2024, 'KOSTAT'], ['Household debt', '91% of GDP', 2024, 'BIS']]);
    $('sourceList').innerHTML = D.sources.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
  }

  /* ---------- regions explorer ---------- */
  var compare = [];
  function renderRegions() {
    var q = ($('regionSearch').value || '').toLowerCase();
    var sortKey = $('regionSort').value;
    var rows = D.regions.filter(function (r) { return !q || r.name.toLowerCase().indexOf(q) >= 0 || r.ko.indexOf(q) >= 0; });
    rows.sort(function (a, b) {
      if (sortKey === 'name') return a.name.localeCompare(b.name);
      return b[sortKey] - a[sortKey];
    });
    $('tableRegions').innerHTML = tableHtml('regions', ['Region', 'Type', 'Population (M)', 'Aged 65+ (%)', 'Fertility', 'GRDP (₩T)'],
      rows.map(function (r) { return [r.name + ' ' + r.ko, r.type, r.pop.toFixed(2), r.share65.toFixed(1), r.fert.toFixed(2), r.grdp]; }));
    $('tileMap').innerHTML = C.tileMap(D.regions, compare);
    var top = rows.slice().sort(function (a, b) { return b.pop - a.pop; });
    $('chartRegionPop').innerHTML = C.hbarChart(top.slice(0, 8).map(function (r) { return [r.name, r.pop]; }), { fmt: function (v) { return v.toFixed(2) + 'M'; } });
    var old = rows.slice().sort(function (a, b) { return b.share65 - a.share65; });
    $('chartRegionAge').innerHTML = C.hbarChart(old.slice(0, 8).map(function (r) { return [r.name, r.share65]; }), { fmt: function (v) { return v.toFixed(1) + '%'; } });
    // re-attach row clicks
    document.querySelectorAll('#tableRegions tbody tr').forEach(function (tr) {
      tr.addEventListener('click', function () {
        var name = tr.cells[0].textContent.replace(/ [가-힣]+$/, '').trim();
        toggleCompare(name, tr);
      });
    });
    document.querySelectorAll('#tileMap .tile').forEach(function (t) {
      t.addEventListener('click', function () { toggleCompare(t.getAttribute('data-region'), null); });
    });
  }
  function toggleCompare(name, tr) {
    var i = compare.indexOf(name);
    if (i >= 0) compare.splice(i, 1);
    else { compare.push(name); if (compare.length > 2) compare.shift(); }
    renderCompare();
    renderRegionsKeep();
  }
  function renderRegionsKeep() { /* refresh selection highlight only */
    document.querySelectorAll('#tableRegions tbody tr').forEach(function (tr) {
      var name = tr.cells[0].textContent.replace(/ [가-힣]+$/, '').trim();
      tr.classList.toggle('sel', compare.indexOf(name) >= 0);
    });
    $('tileMap').innerHTML = C.tileMap(D.regions, compare);
    document.querySelectorAll('#tileMap .tile').forEach(function (t) {
      t.addEventListener('click', function () { toggleCompare(t.getAttribute('data-region'), null); });
    });
  }
  function renderCompare() {
    if (compare.length < 2) { $('compareOut').textContent = compare.length === 1 ? compare[0] + ' selected — pick one more region to compare.' : 'Select two regions from the table above — for example Seoul and South Jeolla — to see them side by side.'; return; }
    var a = D.regions.find(function (r) { return r.name === compare[0]; });
    var b = D.regions.find(function (r) { return r.name === compare[1]; });
    $('compareOut').innerHTML = tableHtml('compare', ['Indicator', a.name, b.name],
      [['Population (M)', a.pop.toFixed(2), b.pop.toFixed(2)], ['Share aged 65+ (%)', a.share65.toFixed(1), b.share65.toFixed(1)],
       ['Fertility', a.fert.toFixed(2), b.fert.toFixed(2)], ['GRDP (₩ trillion)', a.grdp, b.grdp],
       ['Type', a.type, b.type]]) + '<p class="src">Sources: KOSTAT, 2024 (population, age, fertility); Bank of Korea, 2023 (GRDP).</p>';
  }
  $('regionSearch').addEventListener('input', renderRegions);
  $('regionSort').addEventListener('change', renderRegions);

  /* ---------- calculators ---------- */
  var cpiIndex = [100];
  for (var i = 0; i < D.series.cpi.values.length; i++) cpiIndex.push(cpiIndex[i] * (1 + D.series.cpi.values[i] / 100));
  // cpiIndex[k] = price level at start of YEARS[k]; index 10 = end of 2024.
  function fillYearSelects() {
    [$('inflFrom'), $('inflTo')].forEach(function (sel) {
      D.YEARS.forEach(function (y) { var o = document.createElement('option'); o.value = y; o.textContent = y; sel.appendChild(o); });
    });
    $('inflFrom').value = '2015'; $('inflTo').value = '2024';
  }
  function calcInflation() {
    var amt = parseFloat($('inflAmount').value) || 0;
    var fi = D.YEARS.indexOf(+$('inflFrom').value), ti = D.YEARS.indexOf(+$('inflTo').value);
    if (ti < fi) { var t = fi; fi = ti; ti = t; }
    var ratio = cpiIndex[ti + 1] / cpiIndex[fi];
    var out = amt * ratio;
    $('inflOut').textContent = '₩' + Math.round(amt).toLocaleString('en-US') + ' in ' + D.YEARS[fi] + ' buys what ₩' + Math.round(out).toLocaleString('en-US') + ' buys in ' + D.YEARS[ti] + ' — prices rose ' + ((ratio - 1) * 100).toFixed(1) + '%. (KOSTAT CPI)';
  }
  $('inflGo').addEventListener('click', calcInflation);
  var depProj = { 2025: 28.5, 2030: 35.7, 2035: 43.9, 2040: 53.6, 2045: 64.8, 2050: 76.9, 2055: 88.5, 2060: 96.7, 2065: 102.5, 2070: 105.9 };
  function calcAgeing() {
    var y = +$('ageSlider').value;
    $('ageYearOut').textContent = y;
    var v = depProj[y];
    $('ageOut').textContent = 'In ' + y + ', ' + v.toFixed(1) + ' people aged 65+ will depend on every 100 working-age Koreans — up from 27.9 in 2024. ' + (v >= 100 ? 'More retirees than workers.' : 'That is ' + (v / 27.9).toFixed(1) + '× the 2024 burden.') + ' (KOSTAT projection)';
  }
  $('ageSlider').addEventListener('input', calcAgeing);

  /* ---------- EN/KO toggle ---------- */
  var ko = false;
  var navKo = { 'Overview': '개요', 'Population': '인구', 'Economy': '경제', 'Work & jobs': '일자리', 'Prices & living': '물가·생활', 'Health & education': '건강·교육', 'Regions': '지역', 'Korea & the world': '한국과 세계', 'Methods & sources': '방법·출처' };
  $('langToggle').addEventListener('click', function () {
    ko = !ko;
    document.querySelectorAll('[data-nav]').forEach(function (a) {
      var en = a.getAttribute('data-en') || a.textContent;
      if (!a.getAttribute('data-en')) a.setAttribute('data-en', en);
      a.textContent = ko ? (navKo[en] || en) : en;
    });
    $('langToggle').textContent = ko ? '한국어 / EN' : 'EN / 한국어';
  });

  /* ---------- boot ---------- */
  fillYearSelects();
  renderTables();
  renderYearDependent();
  calcInflation();
  calcAgeing();
  showPage();
})();
