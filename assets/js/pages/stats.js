(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico, C = GD.charts.COLORS;
    var m = ui.mount({ roles: ['staff', 'admin'], active: 'stats' });
    if (!m) return;
    var month = parseInt(ui.qs.get('month') || '11', 10), year = parseInt(ui.qs.get('year') || '2026', 10);
    var nf = function (n) { return Number(n).toLocaleString('vi-VN'); };
    var f1 = function (n) { return Number(n).toFixed(1).replace('.', ','); };
    var f2 = function (n) { return Number(n).toFixed(2).replace('.', ','); };
    var loadingDemo = ui.demo === 'loading';

    function shell() {
        var months = '', years = '';
        for (var i = 1; i <= 12; i++) months += '<option value="' + i + '"' + (i === month ? ' selected' : '') + '>Tháng ' + i + '</option>';
        for (var y = 2023; y <= 2027; y++) years += '<option value="' + y + '"' + (y === year ? ' selected' : '') + '>' + y + '</option>';
        m.view.innerHTML = '<div class="stats-header"><div><h1 class="page-title">Báo cáo và thống kê</h1><p class="stats-description">Tổng hợp tình hình hoạt động hệ thống Helpdesk</p></div>' +
            '<form class="stats-filter" id="f"><select class="month-select" id="month" aria-label="Tháng">' + months + '</select><select class="month-select" id="year" aria-label="Năm">' + years + '</select>' +
            '<button type="submit" class="btn btn-accent">' + ico('bar-chart', 18) + ' Xem báo cáo</button></form></div><div id="report"></div>';
        document.getElementById('f').addEventListener('submit', function (e) {
            e.preventDefault();
            month = +document.getElementById('month').value; year = +document.getElementById('year').value;
            ui.qs.set('month', month); ui.qs.set('year', year); history.replaceState(null, '', '?' + ui.qs.toString());
            report(true);
        });
    }
    function num(v, skel) { return skel ? '<span class="skeleton" style="display:inline-block;width:72px;height:30px"></span>' : v; }
    function report(animate) {
        var s = S.stats(month, year), sk = loadingDemo;
        var st = S.labels.STATUS, pr = S.labels.PRIORITY;
        var rate = function (c, tot) { return tot > 0 ? c / tot * 100 : 0; };
        var overview = [
            ['Tổng Ticket', nf(s.totalTickets), 'Toàn hệ thống'], ['Ticket tháng này', nf(s.totalMonthlyTickets), 'Tháng ' + month + '/' + year],
            ['Tỷ lệ giải quyết', f1(s.resolutionRate) + '%', s.resolvedCount + ' Ticket đã giải quyết/đóng'], ['Đánh giá trung bình', f2(s.avgRating) + '/5', s.totalRatings + ' lượt đánh giá'],
            ['Tổng User', nf(s.totalUsers), s.customerCount + ' Customer'], ['Tổng phản hồi', nf(s.totalReplies), 'Trong tháng']];
        var tbl = function (title, head, rows, cls) {
            return '<div class="panel report-table-panel' + (cls || '') + '"><h3 class="chart-title">' + title + '</h3><div class="table-wrap"><table class="data-table"><thead><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
                rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></div>';
        };
        document.getElementById('report').innerHTML =
            '<h2 class="section-title">1. Tổng quan hệ thống</h2><div class="stats-overview">' + overview.map(function (o) {
                return '<div class="stat-item"><span>' + o[0] + '</span><strong>' + num(o[1], sk) + '</strong><small>' + o[2] + '</small></div>';
            }).join('') + '</div>' +
            '<h2 class="section-title mt-6">2. Báo cáo đồ thị</h2>' +
            '<div class="panel"><h3 class="chart-title">2.1. Thống kê Ticket theo ngày</h3><p class="chart-description">So sánh số Ticket được tạo và trạng thái hiện tại của các Ticket được tạo trong tháng.</p><div class="chart-lg" id="c-line"></div><div class="chart-legend" id="l-line"></div></div>' +
            '<div class="stats-chart-grid mt-4">' +
            '<div class="panel"><h3 class="chart-title">2.2. Ticket theo trạng thái</h3><div class="chart-sm" id="c-status"></div><div class="chart-legend" id="l-status"></div></div>' +
            '<div class="panel"><h3 class="chart-title">2.3. Phân bố đánh giá</h3><div class="chart-sm" id="c-rating"></div></div>' +
            '<div class="panel"><h3 class="chart-title">2.4. Mức độ ưu tiên</h3><div class="chart-sm" id="c-priority"></div><div class="chart-legend" id="l-priority"></div></div>' +
            '<div class="panel"><h3 class="chart-title">2.5. Số phản hồi theo ngày</h3><div class="chart-sm" id="c-reply"></div></div></div>' +
            '<h2 class="section-title mt-6">3. Báo cáo và nhận xét</h2><div class="report-text">' +
            [['Tình hình xử lý Ticket', s.textReports.status], ['Hiệu quả giải quyết', s.textReports.resolution], ['Mức độ hài lòng của khách hàng', s.textReports.rating], ['Mức độ ưu tiên', s.textReports.priority]].map(function (r) {
                return '<div class="report-item"><h3>' + r[0] + '</h3><p>' + h(sk ? '…' : r[1]) + '</p></div>';
            }).join('') + '</div>' +
            '<h2 class="section-title mt-6">4. Bảng báo cáo chi tiết</h2>' +
            tbl('4.1. Ticket theo trạng thái', ['Trạng thái', 'Số lượng', 'Tỷ lệ'], Object.keys(st).map(function (k) { return [st[k], nf(s.statusCounts[k]), f1(rate(s.statusCounts[k], s.totalMonthlyTickets)) + '%']; })) +
            tbl('4.2. Ticket theo mức độ ưu tiên', ['Mức độ', 'Số lượng', 'Tỷ lệ'], Object.keys(pr).map(function (k) { return [pr[k], nf(s.priorityCounts[k]), f1(rate(s.priorityCounts[k], s.totalMonthlyTickets)) + '%']; }), ' mt-4') +
            tbl('4.3. Phân bố đánh giá khách hàng', ['Mức đánh giá', 'Số lượng', 'Tỷ lệ'], s.ratingCounts.map(function (c, i) { return [(i + 1) + ' sao', nf(c), f1(rate(c, s.totalRatings)) + '%']; }), ' mt-4') +
            '<h2 class="section-title mt-6">5. Thông tin bổ sung</h2><div class="panel"><div class="stats-extra-grid">' +
            [['Customer', nf(s.customerCount)], ['Staff', nf(s.staffCount)], ['Admin', nf(s.adminCount)], ['User bị khóa', nf(s.blockedUsers)], ['Hoạt động trong tháng', nf(s.totalActivities)], ['Thời gian xử lý trung bình', f1(s.avgResolutionHours) + ' giờ'], ['Đánh giá từ 4 sao trở lên', f1(s.positiveRate) + '%']].map(function (x) {
                return '<div><span>' + x[0] + '</span><strong>' + x[1] + '</strong></div>';
            }).join('') + '</div></div>' +
            '<div class="stats-export"><button type="button" class="btn btn-secondary" id="csv">' + ico('download', 18) + ' Xuất báo cáo CSV</button></div>';

        var draw = function (loading) {
            var ds = s.dailyStatus;
            GD.charts.line(document.getElementById('c-line'), { labels: s.labels.map(function (l) { return l; }), loading: loading, series: [
                { name: 'Tạo mới', color: C.created, data: s.created, fill: true }, { name: st.new, color: C.new, data: ds.new }, { name: st.in_progress, color: C.in_progress, data: ds.in_progress }, { name: st.solved, color: C.solved, data: ds.solved }, { name: st.closed, color: C.closed, data: ds.closed }] });
            document.getElementById('l-line').innerHTML = [['Tạo mới', C.created], [st.new, C.new], [st.in_progress, C.in_progress], [st.solved, C.solved], [st.closed, C.closed]].map(function (x) { return '<span><i class="dot" style="background:' + x[1] + '"></i>' + h(x[0]) + '</span>'; }).join('');
            GD.charts.donut(document.getElementById('c-status'), { loading: loading, labels: Object.keys(st).map(function (k) { return k === 'closed' ? 'Đã đóng' : st[k]; }), data: Object.keys(st).map(function (k) { return s.statusCounts[k]; }), colors: [C.new, C.in_progress, C.solved, C.closed], legendEl: document.getElementById('l-status') });
            GD.charts.bar(document.getElementById('c-rating'), { loading: loading, labels: ['1 sao', '2 sao', '3 sao', '4 sao', '5 sao'], data: s.ratingCounts, colors: ['#C9DDD0', '#9CC3AB', '#6FA987', '#2F7D4F', '#0B4220'], unit: 'đánh giá' });
            GD.charts.donut(document.getElementById('c-priority'), { loading: loading, labels: Object.keys(pr).map(function (k) { return pr[k]; }), data: Object.keys(pr).map(function (k) { return s.priorityCounts[k]; }), colors: ['#94A3B8', '#F59E0B', '#DC2626'], legendEl: document.getElementById('l-priority') });
            GD.charts.bar(document.getElementById('c-reply'), { loading: loading, labels: s.labels, data: s.dailyReplies, color: C.created, unit: 'phản hồi' });
        };
        if (sk) { draw(true); }
        else if (animate) { draw(true); setTimeout(function () { draw(false); }, 450); }
        else { draw(false); }
        document.getElementById('csv').addEventListener('click', function () {
            var blob = new Blob([S.csv(month, year)], { type: 'text/csv;charset=utf-8' });
            var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'bao-cao-thong-ke-' + month + '-' + year + '.csv';
            document.body.appendChild(a); a.click(); a.remove();
            ui.toast('Đã tải xuống bao-cao-thong-ke-' + month + '-' + year + '.csv');
        });
    }
    shell(); report(!loadingDemo);
    window.addEventListener('resize', function () { clearTimeout(window.__gdr); window.__gdr = setTimeout(function () { report(false); }, 200); });
})();
