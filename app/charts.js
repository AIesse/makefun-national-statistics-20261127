// charts.js — hand-drawn inline SVG charts. No chart library, no network.
window.KCHARTS = (function () {
  var NAVY = '#12325e', RED = '#c8102e', GREY = '#8a8f98', LIGHT = '#dfe4ea';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function niceMax(v) { var p = Math.pow(10, Math.floor(Math.log10(v))); var n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
  function lineChart(labels, values, opts) {
    opts = opts || {};
    var W = opts.w || 560, H = opts.h || 220, P = { l: 46, r: 12, t: 14, b: 26 };
    var min = opts.min != null ? opts.min : Math.min.apply(null, values) * 0.92;
    var max = opts.max != null ? opts.max : niceMax(Math.max.apply(null, values));
    var x = function (i) { return P.l + i * (W - P.l - P.r) / (labels.length - 1); };
    var y = function (v) { return P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b); };
    var pts = values.map(function (v, i) { return x(i).toFixed(1) + ',' + y(v).toFixed(1); }).join(' ');
    var grid = '';
    for (var g = 0; g <= 3; g++) {
      var gv = min + (max - min) * g / 3, gy = y(gv);
      grid += '<line x1="' + P.l + '" y1="' + gy.toFixed(1) + '" x2="' + (W - P.r) + '" y2="' + gy.toFixed(1) + '" stroke="' + LIGHT + '"/><text x="' + (P.l - 5) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="' + GREY + '">' + (Math.round(gv * 100) / 100) + '</text>';
    }
    var dots = values.map(function (v, i) { return '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="3" fill="' + (opts.color || NAVY) + '"/>'; }).join('');
    var labs = labels.map(function (l, i) { return (i % Math.ceil(labels.length / 6) === 0 || i === labels.length - 1) ? '<text x="' + x(i).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="' + GREY + '">' + esc(l) + '</text>' : ''; }).join('');
    var hl = (opts.highlight != null) ? '<circle cx="' + x(opts.highlight).toFixed(1) + '" cy="' + y(values[opts.highlight]).toFixed(1) + '" r="6" fill="none" stroke="' + RED + '" stroke-width="2.5"/><circle cx="' + x(opts.highlight).toFixed(1) + '" cy="' + y(values[opts.highlight]).toFixed(1) + '" r="3.5" fill="' + RED + '"/>' : '';
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="line chart">' + grid +
      '<polyline points="' + pts + '" fill="none" stroke="' + (opts.color || NAVY) + '" stroke-width="2.5"/>' + dots + labs + hl + '</svg>';
  }
  function barChart(labels, values, opts) {
    opts = opts || {};
    var W = opts.w || 560, H = opts.h || 220, P = { l: 46, r: 12, t: 14, b: 26 };
    var max = niceMax(Math.max.apply(null, values));
    var min = opts.min != null ? opts.min : 0;
    var bw = (W - P.l - P.r) / values.length;
    var y = function (v) { return P.t + (1 - (v - min) / (max - min)) * (H - P.t - P.b); };
    var bars = values.map(function (v, i) {
      var col = (opts.highlight != null && i === opts.highlight) ? RED : (opts.color || NAVY);
      var bx = P.l + i * bw + bw * 0.18, bwid = bw * 0.64;
      return '<rect x="' + bx.toFixed(1) + '" y="' + y(v).toFixed(1) + '" width="' + bwid.toFixed(1) + '" height="' + Math.max(1, H - P.b - y(v)).toFixed(1) + '" rx="2" fill="' + col + '"/>' +
        '<text x="' + (bx + bwid / 2).toFixed(1) + '" y="' + (y(v) - 4).toFixed(1) + '" text-anchor="middle" font-size="10" fill="#333">' + esc(opts.fmt ? opts.fmt(v) : v) + '</text>';
    }).join('');
    var labs = labels.map(function (l, i) { return '<text x="' + (P.l + i * bw + bw / 2).toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="10" fill="' + GREY + '">' + esc(l) + '</text>'; }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="bar chart">' + bars + labs + '</svg>';
  }
  function hbarChart(rows, opts) {
    opts = opts || {};
    var W = opts.w || 560, rh = 30, H = rows.length * rh + 14;
    var max = Math.max.apply(null, rows.map(function (r) { return r[1]; }));
    var out = rows.map(function (r, i) {
      var w = (r[1] / max) * (W - 190);
      var col = r[0] === 'South Korea' ? RED : NAVY;
      var y = 8 + i * rh;
      return '<text x="0" y="' + (y + 13) + '" font-size="12" fill="#222">' + esc(r[0]) + '</text>' +
        '<rect x="150" y="' + y + '" width="' + Math.max(2, w).toFixed(1) + '" height="16" rx="2" fill="' + col + '"/>' +
        '<text x="' + (152 + Math.max(2, w)).toFixed(1) + '" y="' + (y + 13) + '" font-size="11" fill="#333">' + esc(opts.fmt ? opts.fmt(r[1]) : r[1]) + '</text>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="horizontal bar chart">' + out + '</svg>';
  }
  function donut(parts, opts) {
    opts = opts || {};
    var size = 200, cx = 100, cy = 100, r = 74, total = 0;
    parts.forEach(function (p) { total += p[1]; });
    var cols = [NAVY, RED, '#5b7fa6', '#b9c2cc', '#7a1f2b', '#d9a441'];
    var a0 = -Math.PI / 2, segs = '', legend = '';
    parts.forEach(function (p, i) {
      var a1 = a0 + (p[1] / total) * Math.PI * 2;
      var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
      var x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
      var large = (a1 - a0) > Math.PI ? 1 : 0;
      segs += '<path d="M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + '" fill="none" stroke="' + cols[i % cols.length] + '" stroke-width="30"/>';
      a0 = a1;
      legend += '<div class="legend-row"><span class="sw" style="background:' + cols[i % cols.length] + '"></span>' + esc(p[0]) + ' — <b>' + p[1] + '%</b></div>';
    });
    return '<div class="donut-wrap"><svg viewBox="0 0 200 200" width="170" height="170" role="img" aria-label="donut chart">' + segs +
      '<text x="100" y="96" text-anchor="middle" font-size="20" font-weight="700" fill="' + NAVY + '">' + esc(opts.center || '') + '</text>' +
      '<text x="100" y="116" text-anchor="middle" font-size="10" fill="' + GREY + '">' + esc(opts.centerSub || '') + '</text></svg>' +
      '<div class="legend">' + legend + '</div></div>';
  }
  function pyramid(rows) {
    var W = 560, H = 420, mid = W / 2, rh = H / rows.length;
    var max = 3.6;
    var out = rows.map(function (r, i) {
      var y = i * rh + 3, h = rh - 6;
      var mw = (r[1] / max) * (mid - 70), fw = (r[2] / max) * (mid - 70);
      return '<text x="' + mid + '" y="' + (y + h / 2 + 4) + '" text-anchor="middle" font-size="10" fill="' + GREY + '">' + esc(r[0]) + '</text>' +
        '<rect x="' + (mid - 66 - mw).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + NAVY + '"/>' +
        '<rect x="' + (mid + 66).toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + fw.toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + RED + '"/>';
    }).join('');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="population pyramid">' +
      '<text x="' + (mid - 66) + '" y="14" text-anchor="end" font-size="11" fill="' + NAVY + '">Men</text>' +
      '<text x="' + (mid + 66) + '" y="14" font-size="11" fill="' + RED + '">Women</text>' + out + '</svg>';
  }
  function sparkline(values, color) {
    var W = 120, H = 30;
    var min = Math.min.apply(null, values), max = Math.max.apply(null, values);
    var pts = values.map(function (v, i) {
      return (i * W / (values.length - 1)).toFixed(1) + ',' + (H - 3 - (v - min) / ((max - min) || 1) * (H - 6)).toFixed(1);
    }).join(' ');
    return '<svg viewBox="0 0 ' + W + ' ' + H + '" width="120" height="30" aria-hidden="true"><polyline points="' + pts + '" fill="none" stroke="' + (color || NAVY) + '" stroke-width="2"/></svg>';
  }
  // 17-region tile map: approximate geographic grid, one tile per region.
  function tileMap(regions, selected) {
    var grid = { 'Gangwon': [5, 0], 'Gyeonggi': [3, 1], 'Seoul': [4, 1], 'Incheon': [2, 1], 'North Chungcheong': [4, 2], 'South Chungcheong': [2, 2], 'Sejong': [3, 2], 'North Gyeongsang': [6, 2], 'North Jeolla': [3, 3], 'South Gyeongsang': [5, 4], 'Ulsan': [6, 3], 'Busan': [6, 4], 'South Jeolla': [2, 4], 'Gwangju': [3, 4], 'Daegu': [5, 3], 'Daejeon': [4, 3], 'Jeju': [2, 5] };
    var cell = 74, gap = 6;
    var tiles = regions.map(function (r) {
      var g = grid[r.name]; if (!g) return '';
      var x = g[0] * (cell + gap), y = g[1] * (cell + gap);
      var sel = selected && selected.indexOf(r.name) >= 0;
      var fill = sel ? RED : NAVY;
      var short = r.name.replace('North ', 'N. ').replace('South ', 'S. ');
      return '<g class="tile" data-region="' + esc(r.name) + '"><rect x="' + x + '" y="' + y + '" width="' + cell + '" height="' + cell + '" rx="8" fill="' + fill + '"/>' +
        '<text x="' + (x + cell / 2) + '" y="' + (y + 24) + '" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">' + esc(short) + '</text>' +
        '<text x="' + (x + cell / 2) + '" y="' + (y + 44) + '" text-anchor="middle" font-size="13" font-weight="700" fill="#fff">' + r.pop.toFixed(2) + 'M</text>' +
        '<text x="' + (x + cell / 2) + '" y="' + (y + 62) + '" text-anchor="middle" font-size="10" fill="#dfe4ea">' + r.share65.toFixed(1) + '% 65+</text></g>';
    }).join('');
    return '<svg viewBox="0 0 580 480" class="tilemap" role="img" aria-label="tile map of 17 regions">' + tiles + '</svg>';
  }
  return { lineChart: lineChart, barChart: barChart, hbarChart: hbarChart, donut: donut, pyramid: pyramid, sparkline: sparkline, tileMap: tileMap, NAVY: NAVY, RED: RED };
})();
