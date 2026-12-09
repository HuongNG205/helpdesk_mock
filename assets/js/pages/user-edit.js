(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ roles: ['admin'], active: 'users' });
    if (!m) return;
    var me = m.user, id = +(ui.qs.get('u') || 5), u = S.user(id);
    if (!u) { m.view.innerHTML = ui.emptyState('users', 'Không tìm thấy tài khoản', '', '<a class="btn" href="users.html">Về danh sách</a>'); return; }
    var self = me.id === u.id, errs = {};
    function draw(v) {
        v = v || {};
        var blocked = v.is_blocked != null ? +v.is_blocked : (ui.demo === 'block' ? 1 : +u.is_blocked);
        var f = function (id, label, val, ro, err, type) { return '<div class="field' + (err ? ' has-error' : '') + '"><label for="' + id + '" class="field-label">' + label + '</label><input id="' + id + '" type="' + (type || 'text') + '" class="input' + (err ? ' is-error' : '') + '" value="' + h(val) + '"' + (ro ? ' readonly' : '') + '>' + (err ? '<p class="field-error">' + h(err) + '</p>' : '') + '</div>'; };
        var sel = function (id, label, opts, cur) { return '<div class="field"><label for="' + id + '" class="field-label">' + label + '</label><select id="' + id + '" class="input"' + (self ? ' disabled' : '') + '>' + Object.keys(opts).map(function (k) { return '<option value="' + k + '"' + (String(cur) === String(k) ? ' selected' : '') + '>' + opts[k] + '</option>'; }).join('') + '</select></div>'; };
        var mine = S.tickets(null, { userId: u.id }), p = ui.paginate(mine, 5);
        m.view.innerHTML = '<div class="back-head back-head-left"><a href="users.html" class="back-link" aria-label="Quay lại">' + ico('arrow-left') + '</a><h1 class="page-title">' + h(u.name) + '</h1></div>' +
            '<div class="panel narrow"><form id="f" class="form-stack" novalidate>' + f('uid', 'Mã tài khoản', u.id, true) + f('name', 'Tên tài khoản', v.name != null ? v.name : u.name, false, errs.name) + f('email', 'Email', v.email != null ? v.email : u.email, false, errs.email, 'email') +
            '<div class="form-row-2">' + sel('role', 'Vai trò', S.labels.ROLES, v.role || u.role) + sel('is_blocked', 'Trạng thái', S.labels.USER_STATUS, blocked) + '</div>' +
            '<div class="field" id="reason-field"' + (blocked ? '' : ' hidden') + '><label for="reason" class="field-label">Lý do chặn</label><input id="reason" class="input" maxlength="255" placeholder="Chỉ áp dụng khi trạng thái là Đã chặn" value="' + h(v.blocked_reason != null ? v.blocked_reason : (u.blocked_reason || (ui.demo === 'block' ? 'Vi phạm quy định sử dụng' : ''))) + '"' + (self ? ' disabled' : '') + '></div>' +
            '<div class="btn-row"><button class="btn" type="submit">Xác nhận</button>' + (self ? '' : '<button type="button" class="btn btn-danger-ghost" id="del">Xóa tài khoản</button>') + '</div></form></div>' +
            '<hr class="divider"><h2 class="title-sm mb-5">Tổng số Ticket: ' + mine.length + '</h2><div id="tbl">' + ui.ticketTable(p.items, 'customer') + '<div class="pager">' + ui.pager(p) + '</div></div>';
        m.flash.innerHTML = Object.keys(errs).length ? ui.alert('error', Object.keys(errs).map(function (k) { return errs[k]; })) : '';
        var sb = document.getElementById('is_blocked'), rf = document.getElementById('reason-field');
        sb.addEventListener('change', function () { rf.hidden = sb.value !== '1'; });
        document.getElementById('f').addEventListener('submit', function (e) {
            e.preventDefault();
            var patch = { name: document.getElementById('name').value, email: document.getElementById('email').value };
            if (!self) { patch.role = document.getElementById('role').value; patch.is_blocked = +sb.value; patch.blocked_reason = document.getElementById('reason').value; }
            var r = S.updateUser(u.id, patch);
            if (!r.ok) { errs = r.errors || {}; draw(patch); if (!Object.keys(errs).length) ui.toast(r.error, 'error'); return; }
            ui.flash('Đã cập nhật tài khoản ' + r.user.name + '.'); location.href = 'users.html';
        });
        var del = document.getElementById('del');
        if (del) del.addEventListener('click', function () {
            ui.confirm({ title: 'Xóa tài khoản này?', body: 'Tài khoản ' + u.name + ' sẽ bị xóa. Thao tác này không thể hoàn tác.', confirmText: 'Xóa' }).then(function (ok) {
                if (!ok) return; var r = S.deleteUser(u.id);
                if (r.ok) { ui.flash('Đã xóa tài khoản ' + u.name + '.'); location.href = 'users.html'; } else ui.toast(r.error, 'error');
            });
        });
        var tb = document.getElementById('tbl');
        ui.bindTicketTable(tb, function () { draw(); });
    }
    draw();
})();
