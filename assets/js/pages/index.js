(function () {
    var ui = GD.ui, S = ui.S, h = ui.h;
    var m = ui.mount({ guestRedirect: true, hero: true });
    if (!m) return;
    var q = ui.qs.get('q') || '';
    m.hero.innerHTML = '<section class="hero"><div class="hero-inner"><div class="eyebrow">Trung tâm hỗ trợ</div><h1>Tìm lời giải cho vấn đề của bạn</h1>' +
        '<p class="hero-lead">Duyệt các ticket đã được giải quyết và đóng. Có thể câu trả lời bạn cần đã có sẵn.</p>' +
        ui.searchBox({ action: 'index.html', variant: 'hero', value: q, placeholder: 'Tìm giải pháp theo tiêu đề...' }) +
        '<p class="hero-note">Chưa tìm thấy? <a href="register.html">Đăng ký</a> để gửi ticket mới.</p></div></section>';
    var list = S.publicClosed(q), p = ui.paginate(list, 6);
    m.view.innerHTML = '<div class="section-head"><h2 class="section-title">' + (q ? 'Kết quả cho “' + h(q) + '” · ' + list.length + ' ticket' : 'Ticket đã giải quyết gần đây') + '</h2></div>' +
        '<div class="card-list">' + (p.items.length ? p.items.map(ui.ticketCard).join('') :
            ui.emptyState('search', 'Không tìm thấy kết quả.', 'Hãy thử từ khóa khác hoặc đăng ký để gửi ticket mới.', '<a href="register.html" class="btn">Đăng ký</a>')) + '</div>' +
        '<div class="pager">' + ui.pager(p) + '</div>';
})();
