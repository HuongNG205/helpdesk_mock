(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ roles: ['staff', 'admin'], active: 'tickets' });
    if (!m) return;
    var u = m.user, key = ui.qs.get('t') || ui.qs.get('id');
    var t = key ? S.ticket(key) : null;
    if (!t) { m.view.innerHTML = ui.emptyState('inbox', 'Không tìm thấy ticket', '', '<a class="btn" href="staff-tickets.html">Về danh sách</a>'); return; }
    var content = S.can.updateContent(t, u);
    var errs = {}, demoStatus = ui.demo === 'status-error';

    function draw(values) {
        values = values || {};
        var pr = values.priority || t.priority, st = values.status || t.status;
        m.view.innerHTML = '<div class="back-head"><a href="ticket.html?id=' + h(t.track_id) + '" class="back-link" aria-label="Quay lại">' + ico('arrow-left') + '</a><h1 class="page-title">Sửa Ticket <span class="mono">' + h(t.track_id) + '</span></h1></div>' +
            '<form class="form-card form-stack" id="f" novalidate>' +
            '<div class="field' + (errs.title ? ' has-error' : '') + '"><label for="title" class="field-label">Tiêu đề</label>' +
            (content ? '<input id="title" class="input" maxlength="255" value="' + h(values.title != null ? values.title : t.title) + '">' : '<input id="title" class="input" value="' + h(t.title) + '" readonly><p class="field-help">Chỉ quản trị viên được sửa tiêu đề và nội dung.</p>') +
            (errs.title ? '<p class="field-error">' + h(errs.title) + '</p>' : '') + '</div>' +
            '<div class="form-row-2"><div class="field"><span class="field-label">Mức độ ưu tiên</span><div class="segmented" role="radiogroup">' + Object.keys(S.labels.PRIORITY).map(function (k) {
                return '<label><input type="radio" name="priority" value="' + k + '"' + (pr === k ? ' checked' : '') + '><span>' + S.labels.PRIORITY[k] + '</span></label>';
            }).join('') + '</div></div>' +
            '<div class="field' + (errs.status ? ' has-error' : '') + '"><label for="status" class="field-label">Trạng thái</label><select id="status" class="input' + (errs.status ? ' is-error' : '') + '">' +
            Object.keys(S.labels.STATUS).map(function (k) { return '<option value="' + k + '"' + (st === k ? ' selected' : '') + '>' + S.labels.STATUS[k] + '</option>'; }).join('') + '</select>' +
            (errs.status ? '<p class="field-error">' + h(errs.status) + '</p>' : '') + '</div></div>' +
            '<div class="field' + (errs.message ? ' has-error' : '') + '"><span class="field-label">Nội dung</span>' +
            (content ? ui.rte({ id: 'msg', value: values.message != null ? values.message : t.message }) : '<div class="message rich">' + t.message + '</div>') +
            (errs.message ? '<p class="field-error">' + h(errs.message) + '</p>' : '') + '</div>' +
            '<div class="btn-row"><button class="btn btn-lg" type="submit">' + ico('check', 18) + ' Cập nhật</button><a href="ticket.html?id=' + h(t.track_id) + '" class="btn btn-secondary btn-lg">Hủy</a></div></form>';
        m.flash.innerHTML = Object.keys(errs).length ? ui.alert('error', Object.keys(errs).map(function (k) { return errs[k]; })) : '';
        var rte = content ? ui.rteInit('msg') : null;
        document.getElementById('f').addEventListener('submit', function (e) {
            e.preventDefault();
            var patch = { priority: (document.querySelector('input[name=priority]:checked') || {}).value, status: document.getElementById('status').value };
            if (content) { patch.title = document.getElementById('title').value; patch.message = rte.get(); }
            var r = S.updateTicket(t.id, patch);
            if (!r.ok) { errs = r.errors || {}; draw(patch); if (!Object.keys(errs).length) ui.toast(r.error, 'error'); return; }
            ui.flash('Đã cập nhật ticket ' + t.track_id + '.'); location.href = 'ticket.html?id=' + t.track_id;
        });
    }
    if (demoStatus) { errs = { status: 'Ticket đã có phản hồi của nhân viên nên không thể chuyển về “Chờ giải quyết”.' }; draw({ status: 'new' }); } else draw();
})();
