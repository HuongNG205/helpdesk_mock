(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ aside: true, active: 'tickets' });
    if (!m) return;
    var u = m.user, key = ui.qs.get('t') || ui.qs.get('id');
    var t = key ? S.ticket(key) : null;
    if (!t) { m.aside.remove(); m.view.innerHTML = ui.emptyState('inbox', 'Không tìm thấy ticket', 'Ticket có thể đã bị xóa hoặc đường dẫn không đúng.', '<a class="btn" href="' + ui.startPage(u && u.role) + '">Về trang chính</a>'); return; }
    if (!S.can.view(t, u)) {
        if (!u) { location.replace('login.html'); return; }
        ui.render403('Bạn không có quyền xem ticket này.'); return;
    }
    var D = ui.demo, SAMPLE_DRAFT = '<p>Cảm ơn anh, em đã thử lại và đăng nhập được rồi ạ.</p>';

    function message(cls, name, id, role, date, html) {
        return '<article class="message ' + cls + '"><div class="message-head">' + ui.avatar(name, 'md', ui.tone(id)) +
            '<div class="message-meta"><span class="message-author">' + h(name) + (role ? ' ' + ui.roleChip(role) : '') + '</span><span class="message-date">' + date + '</span></div></div><div class="rich">' + html + '</div></article>';
    }
    function render(ephemeral) {
        t = S.ticket(t.id);
        var isClosed = t.status === 'closed', keys = Object.keys(S.labels.STATUS), idx = keys.indexOf(t.status);
        var o = '<div class="ticket-hero"><a href="#" class="back-link" id="back" aria-label="Quay lại">' + ico('arrow-left') + '</a><div class="ticket-hero-main"><h1>' + h(t.title) + '</h1>' +
            '<div class="ticket-hero-badges">' + ui.statusBadge(t.status) + ui.priorityBadge(t.priority) + '<span class="track-id">' + h(t.track_id) + '</span></div></div><div class="show-actions">' +
            (S.can.update(t, u) ? '<a href="ticket-edit.html?id=' + h(t.track_id) + '" class="btn btn-secondary">' + ico('pencil', 16) + ' Sửa</a>' : '') +
            (S.can.remove(t, u) ? '<button type="button" class="btn btn-danger-ghost" id="del">' + ico('trash', 16) + ' Xóa</button>' : '') + '</div></div>';
        if (isClosed) o += '<div class="banner banner-info">' + ico('info', 18) + '<span>' + (u ? 'Ticket đã đóng, bạn không thể trả lời thêm.' : 'Ticket này đã đóng. Bạn chỉ có thể xem nội dung.') + '</span></div>';
        else if (t.status === 'new' && u && u.role === 'customer') o += '<div class="banner banner-neutral">' + ico('clock', 18) + '<span>Nhân viên sẽ phản hồi sớm nhất có thể.</span></div>';
        o += '<div class="thread" id="thread">' + message('message--customer', t.customer.name, t.customer.id, null, S.fmtDateTime(t.created_at), t.message);
        t.replies.forEach(function (r) {
            var st = S.isStaff(r.user), cls = u && u.id === r.user_id ? 'message--own' : (st ? 'message--staff' : 'message--customer');
            o += message(cls, r.user.name, r.user.id, st ? r.user.role : null, S.fmtDateTime(r.created_at), r.message);
        });
        if (ephemeral) o += message('message--own', u.name, u.id, S.isStaff(u) ? u.role : null, 'Vừa xong', SAMPLE_DRAFT);
        o += '</div>';
        if (S.can.reply(t, u)) {
            o += '<form class="composer" id="reply" novalidate><div class="composer-title">Trả lời</div>' + ui.rte({ id: 'rmsg', placeholder: 'Nhập nội dung trả lời...' }) +
                '<div class="composer-actions"><button class="btn" type="submit" id="send">' + ico('send', 18) + ' Gửi trả lời</button></div></form>';
        }
        if (S.can.rate(t, u)) {
            var cur = t.rating ? t.rating.stars : 0, ex = !!t.rating;
            o += '<div class="rating-box"><form class="rating-form" id="rate" novalidate><span class="field-label">Đánh giá:</span><div class="rate">';
            for (var i = 5; i >= 1; i--) o += '<input type="radio" id="star' + i + '" name="stars" value="' + i + '"' + (cur === i ? ' checked' : '') + '><label for="star' + i + '" title="' + i + ' sao">' + ico('star', 32) + '</label>';
            o += '</div><button class="btn" type="submit">' + (ex ? 'Cập nhật' : 'Gửi đánh giá') + '</button>' + (ex ? '<button type="button" class="btn btn-danger-ghost" id="rate-del">Xóa đánh giá</button>' : '') + '</form></div>';
        }
        m.view.innerHTML = o;

        var steps = keys.map(function (k, i) {
            var st = (i < idx || isClosed) ? 'is-done' : (i === idx ? 'is-current' : '');
            return '<li class="step ' + st + '">' + (i < keys.length - 1 ? '<span class="step-track"></span>' : '') + '<span class="step-dot">' + (st === 'is-done' ? ico('check', 14) : (st === 'is-current' ? '<span class="step-core"></span>' : '')) + '</span><span class="step-label">' + S.labels.STATUS[k] + '</span></li>';
        }).join('');
        m.aside.innerHTML = '<div class="stepper-card"><h2 class="info-title">Tiến độ xử lý</h2><ol class="stepper">' + steps + '</ol></div>' +
            '<div class="info-card"><h2 class="info-title">Thông tin Ticket</h2><ul class="info-list">' +
            '<li><span class="info-label">Mã Ticket</span><span class="info-value mono">' + h(t.track_id) + '</span></li>' +
            '<li><span class="info-label">Trạng thái</span><span class="info-value">' + ui.statusBadge(t.status) + '</span></li>' +
            '<li><span class="info-label">Ngày tạo</span><span class="info-value">' + S.fmtDate(t.created_at) + '</span></li>' +
            '<li><span class="info-label">Mức độ ưu tiên</span><span class="info-value">' + ui.priorityBadge(t.priority) + '</span></li>' +
            '<li><span class="info-label">Người tạo</span><span class="info-value">' + ui.avatar(t.customer.name, 'sm', ui.tone(t.customer.id)) + ' ' + h(t.customer.name) + '</span></li>' +
            '<li><span class="info-label">Đánh giá</span><span class="info-value">' + ui.stars(t.rating ? t.rating.stars : 0) + '</span></li></ul></div>' +
            (u ? '' : '<div class="info-card cta-card"><h3>Cần hỗ trợ riêng?</h3><p>Đăng nhập để gửi ticket và được nhân viên phản hồi.</p><a href="login.html" class="btn btn-block">Đăng nhập để gửi ticket</a></div>');
        wire();
    }
    function wire() {
        document.getElementById('back').addEventListener('click', function (e) { e.preventDefault(); if (document.referrer && history.length > 1) history.back(); else location.href = u ? (u.role === 'customer' ? 'tickets.html' : 'staff-tickets.html') : 'index.html'; });
        var del = document.getElementById('del');
        if (del) del.addEventListener('click', askDelete);
        var rf = document.getElementById('reply');
        if (rf) {
            var rte = ui.rteInit('rmsg');
            if (D === 'composer-focus') { rte.set(SAMPLE_DRAFT); rte.focus(); }
            rf.addEventListener('submit', function (e) {
                e.preventDefault();
                if (!rte.text()) { ui.toast('Vui lòng nhập Nội dung.', 'error'); return; }
                var btn = document.getElementById('send'); btn.classList.add('is-loading'); btn.innerHTML = '<span class="spinner"></span> Đang gửi...';
                var html = rte.get();
                setTimeout(function () {
                    var r = S.addReply(t.id, html);
                    if (!r.ok) { btn.classList.remove('is-loading'); btn.innerHTML = ico('send', 18) + ' Gửi trả lời'; ui.toast(r.error, 'error'); return; }
                    render(); ui.toast('Đã gửi trả lời.');
                    var th = document.getElementById('thread'); if (th && th.lastElementChild && th.lastElementChild.scrollIntoView) th.lastElementChild.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 600);
            });
        }
        var rt = document.getElementById('rate');
        if (rt) {
            rt.addEventListener('submit', function (e) {
                e.preventDefault();
                var c = rt.querySelector('input[name=stars]:checked');
                if (!c) { ui.toast('Vui lòng chọn số sao.', 'error'); return; }
                var r = S.rate(t.id, c.value);
                if (!r.ok) { ui.toast(r.error, 'error'); return; }
                render(); ui.toast('Cảm ơn bạn đã đánh giá.');
            });
            var rd = document.getElementById('rate-del');
            if (rd) rd.addEventListener('click', askRateDelete);
        }
    }
    function askDelete() {
        ui.confirm({ title: 'Xóa ticket này?', body: 'Ticket ' + t.track_id + ' và các phản hồi sẽ bị xóa. Thao tác này không thể hoàn tác.', confirmText: 'Xóa' }).then(function (ok) {
            if (!ok) return;
            var r = S.deleteTicket(t.id);
            if (r.ok) { ui.flash('Đã xóa ticket ' + t.track_id + '.'); location.href = u.role === 'customer' ? 'tickets.html' : 'staff-tickets.html'; } else ui.toast(r.error, 'error');
        });
    }
    function askRateDelete() {
        ui.confirm({ title: 'Xóa đánh giá?', body: 'Đánh giá của bạn cho ticket này sẽ bị xóa. Bạn vẫn có thể đánh giá lại sau.', confirmText: 'Xóa' }).then(function (ok) {
            if (!ok) return;
            var r = S.deleteRating(t.id);
            if (r.ok) { render(); ui.toast('Đã xóa đánh giá.'); }
        });
    }
    render(D === 'reply-sent');
    if (D === 'reply-sent') ui.toast('Đã gửi trả lời.', 'success', 60000);
    if (D === 'modal-rating-delete' && document.getElementById('rate-del')) askRateDelete();
    if (D === 'modal-delete' && document.getElementById('del')) askDelete();
})();
