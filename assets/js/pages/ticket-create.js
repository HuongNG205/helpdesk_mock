(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ roles: ['customer'], active: 'create', aside: true });
    if (!m) return;
    var SAMPLE = '<p>Chào bộ phận hỗ trợ, em đã đổi mật khẩu sáng nay nhưng không đăng nhập lại được. Em đã thử: 1) đặt lại mật khẩu 2) dùng trình duyệt khác. Mong anh/chị kiểm tra giúp.</p>';
    var d = ui.demo;
    var state = { title: '', priority: 'medium', message: '', errors: {}, sending: false };
    if (d === 'filled' || d === 'sending') { state.title = 'Không thể đăng nhập sau khi đổi mật khẩu'; state.message = SAMPLE; }
    if (d === 'errors') { state.errors = { title: 'Vui lòng nhập Tiêu đề.', message: 'Vui lòng nhập Nội dung.' }; }
    if (d === 'sending') state.sending = true;

    m.view.innerHTML = '<div class="back-head"><a href="tickets.html" class="back-link" aria-label="Quay lại">' + ico('arrow-left') + '</a><div><h1 class="page-title">Tạo Ticket</h1><p class="page-sub">Mô tả rõ vấn đề để nhân viên hỗ trợ nhanh hơn.</p></div></div><div id="flash2"></div>' +
        '<form class="form-card form-stack" id="f" novalidate>' +
        '<div class="field' + (state.errors.title ? ' has-error' : '') + '" id="fld-title"><label for="title" class="field-label">Tiêu đề</label><input id="title" class="input" maxlength="255" placeholder="Mô tả ngắn gọn vấn đề của bạn" value="' + h(state.title) + '"' + (state.sending ? ' disabled' : '') + '><p class="field-error" data-err="title"' + (state.errors.title ? '' : ' hidden') + '>' + h(state.errors.title || '') + '</p></div>' +
        '<div class="field"><span class="field-label">Mức độ ưu tiên</span><div class="segmented" role="radiogroup" aria-label="Mức độ ưu tiên">' + Object.keys(S.labels.PRIORITY).map(function (k) {
            return '<label><input type="radio" name="priority" value="' + k + '"' + (state.priority === k ? ' checked' : '') + '><span>' + S.labels.PRIORITY[k] + '</span></label>';
        }).join('') + '</div></div>' +
        '<div class="field' + (state.errors.message ? ' has-error' : '') + '" id="fld-message"><span class="field-label">Nội dung</span>' + ui.rte({ id: 'msg', value: state.message, placeholder: 'Bạn đã thử những gì? Lỗi xuất hiện khi nào?' }) +
        '<p class="field-error" data-err="message"' + (state.errors.message ? '' : ' hidden') + '>' + h(state.errors.message || '') + '</p></div>' +
        '<div class="btn-row"><button class="btn btn-lg" type="submit" id="send">' + (state.sending ? '<span class="spinner"></span> Đang gửi...' : ico('send', 18) + ' Gửi Ticket') + '</button><a href="tickets.html" class="btn btn-secondary btn-lg">Hủy</a></div></form>';
    m.aside.innerHTML = '<div class="info-card"><h2 class="info-title">Mẹo để được hỗ trợ nhanh</h2><ul class="tip-list">' +
        ['Nêu rõ thiết bị và trình duyệt', 'Ghi lại các bước đã thử', 'Chọn mức ưu tiên đúng với mức độ khẩn cấp'].map(function (t) { return '<li>' + ico('check-circle', 18) + '<span>' + t + '</span></li>'; }).join('') + '</ul></div>';
    var rte = ui.rteInit('msg');
    if (state.sending) { document.getElementById('send').classList.add('is-loading'); rte.area.setAttribute('contenteditable', 'false'); }
    if (d === 'errors') { m.flash.innerHTML = ui.alert('error', ['Vui lòng nhập Tiêu đề.', 'Vui lòng nhập Nội dung.']); rte.box.classList.add('is-error'); document.getElementById('title').classList.add('is-error'); }

    function showErrors(errs) {
        m.flash.innerHTML = Object.keys(errs).length ? ui.alert('error', Object.keys(errs).map(function (k) { return errs[k]; })) : '';
        ['title', 'message'].forEach(function (k) {
            var p = document.querySelector('[data-err="' + k + '"]'), fld = document.getElementById('fld-' + k);
            p.hidden = !errs[k]; p.textContent = errs[k] || ''; fld.classList.toggle('has-error', !!errs[k]);
        });
        document.getElementById('title').classList.toggle('is-error', !!errs.title);
        rte.box.classList.toggle('is-error', !!errs.message);
    }
    document.getElementById('f').addEventListener('submit', function (e) {
        e.preventDefault();
        var data = { title: document.getElementById('title').value, message: rte.get(), priority: (document.querySelector('input[name=priority]:checked') || {}).value };
        var errs = {};
        if (!data.title.trim()) errs.title = 'Vui lòng nhập Tiêu đề.';
        if (!rte.text()) errs.message = 'Vui lòng nhập Nội dung.';
        showErrors(errs);
        if (Object.keys(errs).length) return;
        var btn = document.getElementById('send');
        btn.classList.add('is-loading'); btn.innerHTML = '<span class="spinner"></span> Đang gửi...';
        setTimeout(function () {
            var r = S.createTicket(data);
            if (!r.ok) { btn.classList.remove('is-loading'); btn.innerHTML = ico('send', 18) + ' Gửi Ticket'; showErrors(r.errors || {}); ui.toast(r.error, 'error'); return; }
            ui.flash('Ticket ' + r.ticket.track_id + ' đã được gửi.');
            location.href = 'ticket.html?id=' + r.ticket.track_id;
        }, 900);
    });
})();
