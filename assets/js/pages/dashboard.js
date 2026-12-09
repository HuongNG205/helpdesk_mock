(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ roles: ['customer'], active: 'dashboard', aside: true });
    if (!m) return;
    var u = m.user, mine = S.tickets(u);
    var by = function (s) { return mine.filter(function (t) { return t.status === s; }).length; };
    var total = mine.length, waiting = by('new'), inProgress = by('in_progress'), solved = by('solved'), closed = by('closed');
    var pct = function (v) { return total > 0 ? Math.round(v / total * 10000) / 100 : 0; };
    var cards = [['Tổng số Ticket', total, 'ticket', ''], ['Đã giải quyết', solved + closed, 'check-circle', 'stat-icon-success'], ['Đang giải quyết', inProgress, 'activity', 'stat-icon-warning'], ['Chờ giải quyết', waiting, 'clock', 'stat-icon-info']];
    m.view.innerHTML = '<div class="page-head"><div><h1 class="page-title">Dashboard</h1><p class="page-sub">Xin chào, ' + h(u.name) + '</p></div>' +
        '<a href="ticket-create.html" class="btn btn-accent btn-lg">' + ico('plus', 18) + ' Tạo Ticket mới</a></div>' +
        '<div class="stat-grid">' + cards.map(function (c) {
            return '<div class="stat-card"><span class="stat-icon ' + c[3] + '">' + ico(c[2], 24) + '</span><div><div class="stat-label">' + c[0] + '</div><div class="stat-value">' + c[1] + '</div></div></div>';
        }).join('') + '</div>' +
        '<div class="panel"><h2 class="chart-title">Tình trạng ticket của bạn</h2><p class="chart-description">Tỷ lệ ticket theo trạng thái xử lý.</p>' +
        '<div class="progress" role="img" aria-label="Tỷ lệ ticket theo trạng thái"><span class="progress-seg seg-new" style="width:' + pct(waiting) + '%"></span><span class="progress-seg seg-in_progress" style="width:' + pct(inProgress) + '%"></span><span class="progress-seg seg-solved" style="width:' + pct(solved) + '%"></span><span class="progress-seg seg-closed" style="width:' + pct(closed) + '%"></span></div>' +
        '<div class="legend"><span class="legend-item"><i class="dot seg-new"></i> Chờ giải quyết <strong>' + waiting + '</strong></span><span class="legend-item"><i class="dot seg-in_progress"></i> Đang giải quyết <strong>' + inProgress + '</strong></span>' +
        '<span class="legend-item"><i class="dot seg-solved"></i> Đã giải quyết <strong>' + solved + '</strong></span><span class="legend-item"><i class="dot seg-closed"></i> Đóng <strong>' + closed + '</strong></span></div></div>';
    var recent = S.publicClosed().filter(function (t) { return t.rating && t.rating.stars >= 3; }).slice(0, 5);
    m.aside.innerHTML = '<div class="recent-box"><h2>Gần đây</h2><p class="hint">Ticket đã đóng được đánh giá từ 3 sao trở lên</p><div class="card-list">' +
        (recent.length ? recent.map(ui.ticketCard).join('') : '<p class="empty-text">Chưa có ticket nào để gợi ý.</p>') + '</div></div>';
})();
