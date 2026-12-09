(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ roles: ['admin'], active: 'users' });
    if (!m) return;
    var me = m.user, q = ui.qs.get('q') || '', D = ui.demo;
    m.view.innerHTML = '<div class="page-head"><h1 class="page-title">Danh sách User</h1></div><div class="toolbar">' +
        ui.searchBox({ action: 'users.html', value: q, placeholder: 'Tìm theo mã, tên, email hoặc trạng thái', id: 'list-q' }) + '</div><div id="tbl"></div>';
    var box = document.getElementById('tbl');
    function row(u, i) {
        var self = u.id === me.id;
        var hl = D === 'blocked-row' && u.is_blocked && i === undefined ? '' : '';
        var role = self ? ui.roleChip(u.role) : ui.inlineSelect({ name: 'role', id: u.id, value: u.role, options: S.labels.ROLES, label: 'Vai trò của ' + u.name });
        var stt = self ? '<span class="chip ' + (u.is_blocked ? 'chip-danger' : 'chip-success') + '" title="Bạn không thể thay đổi chính mình">' + S.labels.USER_STATUS[u.is_blocked ? 1 : 0] + '</span>' :
            ui.inlineSelect({ name: 'is_blocked', id: u.id, value: u.is_blocked ? 1 : 0, options: S.labels.USER_STATUS, label: 'Trạng thái của ' + u.name, tone: u.is_blocked ? 'danger' : 'success' });
        return '<tr' + (D === 'blocked-row' && u.is_blocked ? ' class="is-highlight"' : '') + '><td data-label="Mã User"><span class="mono">' + u.id + '</span></td>' +
            '<td data-label="Tên"><a href="user-edit.html?u=' + u.id + '" class="cell-user">' + ui.avatar(u.name, 'sm', ui.tone(u.id)) + h(u.name) + '</a></td><td data-label="Email">' + h(u.email) + '</td>' +
            '<td data-label="Vai trò"><span class="status-cell">' + role + '</span></td><td data-label="Trạng thái"><span class="status-cell">' + stt + '</span></td><td data-label="Ngày tạo">' + S.fmtDate(u.created_at) + '</td>' +
            '<td class="nowrap"><a href="user-edit.html?u=' + u.id + '" class="act-edit">Sửa</a>' + (self ? '' : '<button type="button" class="act-del" data-del="' + u.id + '">Xóa</button>') + '</td></tr>';
    }
    function draw(v) {
        var list = S.users(v), p = ui.paginate(list, 10);
        var th = function (l) { return '<th>' + l + '</th>'; };
        box.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr>' + ['Mã User', 'Tên', 'Email', 'Vai trò', 'Trạng thái', 'Ngày tạo', 'Hoạt động'].map(th).join('') + '</tr></thead><tbody>' +
            (p.items.length ? p.items.map(row).join('') : '<tr><td colspan="7" class="empty">Không có user nào.</td></tr>') + '</tbody></table></div><div class="pager">' + ui.pager(p) + '</div>';
        var menu = null;
        if (D === 'role-menu') menu = [S.labels.ROLES, 'role'];
        if (D === 'status-menu') menu = [S.labels.USER_STATUS, 'is_blocked'];
        if (menu) {
            var cells = box.querySelectorAll('select[data-inline="' + menu[1] + '"]');
            var cell = cells[0] && cells[0].closest('.status-cell'), curVal = cells[0] ? cells[0].value : '';
            if (cell) cell.insertAdjacentHTML('beforeend', '<div class="dropdown-menu" style="left:0;right:auto;top:calc(100% + 6px);min-width:200px">' + Object.keys(menu[0]).map(function (k, i) {
                return '<div class="dropdown-item">' + (menu[1] === 'role' ? ui.roleChip(k) : ui.userStatusChip(+k === 1)) + (String(k) === String(curVal) ? '<span style="float:right">' + ico('check', 16) + '</span>' : '') + '</div>';
            }).join('') + '</div>');
        }
    }
    draw(q);
    box.addEventListener('change', function (e) {
        var s = e.target.closest('select[data-inline]'); if (!s) return;
        var patch = {}; patch[s.dataset.inline] = s.dataset.inline === 'is_blocked' ? +s.value : s.value;
        var r = S.updateUser(s.dataset.id, patch);
        if (r.ok) ui.toast('Đã cập nhật tài khoản ' + r.user.name + '.'); else ui.toast(r.error, 'error');
        draw(ui.qs.get('q') || '');
    });
    box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-del]'); if (!b) return; askDelete(+b.dataset.del);
    });
    function askDelete(id) {
        var u = S.user(id);
        ui.confirm({ title: 'Xóa tài khoản này?', body: 'Tài khoản ' + u.name + ' sẽ bị xóa. Thao tác này không thể hoàn tác.', confirmText: 'Xóa' }).then(function (ok) {
            if (!ok) return;
            var r = S.deleteUser(id);
            if (r.ok) { ui.toast('Đã xóa tài khoản ' + r.user.name + '.'); draw(ui.qs.get('q') || ''); } else ui.toast(r.error, 'error');
        });
    }
    ui.liveSearch(document.getElementById('list-q'), draw);
    if (D === 'modal-delete') askDelete(7);
})();
