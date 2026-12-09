/* ==========================================================================
   Guidance mock - biểu đồ SVG thuần (không canvas, không thư viện) để nhập vào Figma thành vector.
   GD.charts.line / bar / donut. Website thật vẫn dùng Chart.js với cùng bảng màu.
   ========================================================================== */
(function () {
    'use strict';
    window.GD = window.GD || {};
    var NS = 'http://www.w3.org/2000/svg';
    var COLORS = { created: '#2F7D4F', new: '#3B82F6', in_progress: '#F59E0B', solved: '#22A06B', closed: '#64748B' };
    var AXIS = '#5A6B61', GRID = '#E4E9E2';

    function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function niceMax(v) { if (v <= 5) return 5; var p = Math.pow(10, Math.floor(Math.log10(v))); var n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p; }
    function tipEl(el) {
        var t = el.querySelector('.chart-tip');
        if (!t) { t = document.createElement('div'); t.className = 'chart-tip'; t.style.display = 'none'; el.appendChild(t); }
        return t;
    }
    function showTip(el, e, html) {
        var t = tipEl(el), r = el.getBoundingClientRect();
        t.innerHTML = html; t.style.display = 'block';
        var x = e.clientX - r.left + 14, y = e.clientY - r.top - 10;
        if (x + t.offsetWidth > r.width) x = e.clientX - r.left - t.offsetWidth - 14;
        t.style.left = Math.max(0, x) + 'px'; t.style.top = Math.max(0, y) + 'px';
    }
    function hideTip(el) { var t = el.querySelector('.chart-tip'); if (t) t.style.display = 'none'; }
    function svgOpen(w, h) { return '<svg xmlns="' + NS + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" role="img" font-family="\'Be Vietnam Pro\', sans-serif" font-size="12">'; }
    function size(el) { return { w: Math.max(260, el.clientWidth || 600), h: Math.max(180, el.clientHeight || 260) }; }
    function grow(el) {
        requestAnimationFrame(function () {
            requestAnimationFrame(function () {
                Array.prototype.forEach.call(el.querySelectorAll('[data-grow]'), function (n) { n.style.transform = 'scaleY(1)'; });
                Array.prototype.forEach.call(el.querySelectorAll('[data-draw]'), function (n) { n.style.strokeDashoffset = '0'; n.style.opacity = n.getAttribute('data-final') || '1'; });
            });
        });
    }

    /* opts: { labels, series: [{name,color,data,fill}], loading } */
    function line(el, o) {
        var s = size(el), W = s.w, H = s.h, m = { l: 40, r: 14, t: 14, b: 30 };
        var max = 0; o.series.forEach(function (x) { x.data.forEach(function (v) { if (v > max) max = v; }); });
        max = niceMax(max);
        var iw = W - m.l - m.r, ih = H - m.t - m.b, n = o.labels.length;
        var X = function (i) { return m.l + (n === 1 ? iw / 2 : i * iw / (n - 1)); };
        var Y = function (v) { return m.t + ih - (o.loading ? 0.04 : 1) * v / max * ih; };
        var out = svgOpen(W, H);
        for (var g = 0; g <= 5; g++) {
            var gy = m.t + ih - g * ih / 5;
            out += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + gy + '" y2="' + gy + '" stroke="' + GRID + '"/><text x="' + (m.l - 8) + '" y="' + (gy + 4) + '" text-anchor="end" fill="' + AXIS + '">' + Math.round(g * max / 5) + '</text>';
        }
        var step = Math.ceil(n / Math.max(4, Math.floor(iw / 56)));
        o.labels.forEach(function (l, i) { if (i % step === 0) out += '<text x="' + X(i) + '" y="' + (H - 8) + '" text-anchor="middle" fill="' + AXIS + '">' + esc(l) + '</text>'; });
        o.series.forEach(function (x, si) {
            var d = x.data.map(function (v, i) { return (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1); }).join(' ');
            if (x.fill) out += '<path d="' + d + ' L' + X(n - 1).toFixed(1) + ' ' + (m.t + ih) + ' L' + X(0).toFixed(1) + ' ' + (m.t + ih) + ' Z" fill="' + x.color + '" opacity=".12"/>';
            out += '<path d="' + d + '" fill="none" stroke="' + x.color + '" stroke-width="2.25" stroke-linejoin="round" stroke-linecap="round"' + (o.loading ? '' : ' pathLength="1" data-draw="1" style="stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .9s ease"') + '/>';
        });
        out += '<rect class="hit" x="' + m.l + '" y="' + m.t + '" width="' + iw + '" height="' + ih + '" fill="transparent"/><line class="cursor" x1="0" x2="0" y1="' + m.t + '" y2="' + (m.t + ih) + '" stroke="' + GRID + '" stroke-width="1.5" style="display:none"/></svg>';
        el.innerHTML = out; tipEl(el);
        var svg = el.querySelector('svg'), hit = el.querySelector('.hit'), cur = el.querySelector('.cursor');
        hit.addEventListener('mousemove', function (e) {
            var r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * (W / r.width);
            var i = Math.max(0, Math.min(n - 1, Math.round((x - m.l) / (iw / Math.max(1, n - 1)))));
            cur.setAttribute('x1', X(i)); cur.setAttribute('x2', X(i)); cur.style.display = '';
            showTip(el, e, '<strong>Ngày ' + esc(o.labels[i]) + '</strong>' + o.series.map(function (x) { return '<br><span style="color:' + x.color + '">●</span> ' + esc(x.name) + ': ' + x.data[i]; }).join(''));
        });
        hit.addEventListener('mouseleave', function () { cur.style.display = 'none'; hideTip(el); });
        if (!o.loading) grow(el);
    }

    /* opts: { labels, data, colors|color, loading, unit } */
    function bar(el, o) {
        var s = size(el), W = s.w, H = s.h, m = { l: 36, r: 12, t: 20, b: 30 };
        var max = niceMax(Math.max.apply(null, o.data.concat([1])));
        var iw = W - m.l - m.r, ih = H - m.t - m.b, n = o.data.length, bw = Math.min(46, iw / n * 0.6);
        var out = svgOpen(W, H);
        for (var g = 0; g <= 4; g++) {
            var gy = m.t + ih - g * ih / 4;
            out += '<line x1="' + m.l + '" x2="' + (W - m.r) + '" y1="' + gy + '" y2="' + gy + '" stroke="' + GRID + '"/><text x="' + (m.l - 8) + '" y="' + (gy + 4) + '" text-anchor="end" fill="' + AXIS + '">' + Math.round(g * max / 4) + '</text>';
        }
        var step = Math.ceil(n / Math.max(4, Math.floor(iw / 40)));
        o.data.forEach(function (v, i) {
            var cx = m.l + (i + .5) * iw / n, bh = v / max * ih, col = o.colors ? o.colors[i % o.colors.length] : (o.color || COLORS.created);
            out += '<rect data-i="' + i + '" x="' + (cx - bw / 2) + '" y="' + (m.t + ih - bh) + '" width="' + bw + '" height="' + Math.max(bh, 0) + '" rx="4" fill="' + col + '" style="transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(' + (o.loading ? .08 : 0) + ');transition:transform .7s ease"' + (o.loading ? '' : ' data-grow="1"') + '/>';
            if (!o.loading && n <= 12) out += '<text x="' + cx + '" y="' + (m.t + ih - bh - 6) + '" text-anchor="middle" fill="#13201A" font-weight="600">' + v + '</text>';
            if (i % step === 0) out += '<text x="' + cx + '" y="' + (H - 8) + '" text-anchor="middle" fill="' + AXIS + '">' + esc(o.labels[i]) + '</text>';
        });
        out += '</svg>';
        el.innerHTML = out; tipEl(el);
        Array.prototype.forEach.call(el.querySelectorAll('rect[data-i]'), function (r) {
            r.addEventListener('mousemove', function (e) { var i = +r.getAttribute('data-i'); showTip(el, e, '<strong>' + esc(o.labels[i]) + '</strong><br>' + o.data[i] + (o.unit ? ' ' + o.unit : '')); });
            r.addEventListener('mouseleave', function () { hideTip(el); });
        });
        if (!o.loading) grow(el);
    }

    /* opts: { labels, data, colors, legendEl, loading } */
    function donut(el, o) {
        var s = size(el), W = s.w, H = s.h, R = Math.min(W, H) / 2 - 14, cx = W / 2, cy = H / 2, sw = Math.max(22, R * .38), r = R - sw / 2, C = 2 * Math.PI * r;
        var total = o.data.reduce(function (a, b) { return a + b; }, 0);
        var out = svgOpen(W, H), off = 0;
        out += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#EEF1EC" stroke-width="' + sw + '"/>';
        if (total > 0 && !o.loading) o.data.forEach(function (v, i) {
            if (!v) return;
            var len = v / total * C;
            out += '<circle data-i="' + i + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + o.colors[i] + '" stroke-width="' + sw + '" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 ' + cx + ' ' + cy + ')"/>';
            off += len;
        });
        out += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="26" font-weight="700" fill="#13201A">' + (o.loading ? '—' : total) + '</text><text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" fill="' + AXIS + '">Ticket</text></svg>';
        el.innerHTML = out; tipEl(el);
        Array.prototype.forEach.call(el.querySelectorAll('circle[data-i]'), function (c) {
            c.addEventListener('mousemove', function (e) { var i = +c.getAttribute('data-i'); showTip(el, e, '<strong>' + esc(o.labels[i]) + '</strong><br>' + o.data[i] + ' (' + (o.data[i] / total * 100).toFixed(1) + '%)'); });
            c.addEventListener('mouseleave', function () { hideTip(el); });
        });
        if (o.legendEl) o.legendEl.innerHTML = o.labels.map(function (l, i) { return '<span><i class="dot" style="background:' + o.colors[i] + '"></i>' + esc(l) + ' (' + o.data[i] + ')</span>'; }).join('');
    }

    GD.charts = { line: line, bar: bar, donut: donut, COLORS: COLORS };
})();
