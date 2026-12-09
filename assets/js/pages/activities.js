(function () {
    var ui = GD.ui, S = ui.S, h = ui.h;
    var m = ui.mount({ roles: ['admin'], active: 'activities' });
    if (!m) return;
    var q = ui.qs.get('q') || '';
    m.view.innerHTML = '<div class="page-head"><h1 class="page-title">Lịch sử hoạt động</h1></div><div class="toolbar">' + ui.searchBox({ action: 'activities.html', value: q, placeholder: 'Tìm theo người dùng, loại hoặc nội dung', id: 'list-q' }) + '</div><div id="tbl"></div>';
    var box = document.getElementById('tbl');
    function draw(v) {
        var list = S.activities(v), p = ui.paginate(list, 10);
        var th = function (l) { return '<th>' + l + '</th>'; };
        box.innerHTML = '<div class="table-wrap"><table class="data-table"><thead><tr>' + ['STT', 'Ngày', 'User', 'Loại', 'Thông báo', 'Hoạt động'].map(th).join('') + '</tr></thead><tbody>' +
            (p.items.length ? p.items.map(function (a, i) {
                var nu = a.user ? a.user.name : '-';
                return '<tr><td data-label="STT">' + (p.first + i) + '</td><td data-label="Ngày">' + S.fmtDate(a.created_at) + '</td><td data-label="User">' + h(nu) + '</td><td data-label="Loại"><span class="chip">' + h(S.labels.ACTIVITIES[a.action] || a.action) + '</span></td><td data-label="Thông báo">' + h(a.message || '') + '</td><td><button type="button" class="act-del" data-del="' + a.id + '">Xóa</button></td></tr>';
            }).join('') : '<tr><td colspan="6" class="empty">Chưa có hoạt động nào.</td></tr>') + '</tbody></table></div><div class="pager">' + ui.pager(p) + '</div>';
    }
    draw(q);
    box.addEventListener('click', function (e) {
        var b = e.target.closest('[data-del]'); if (!b) return;
        ui.confirm({ title: 'Xóa dòng lịch sử này?', body: 'Thao tác này không thể hoàn tác.', confirmText: 'Xóa' }).then(function (ok) { if (ok) { S.deleteActivity(b.dataset.del); draw(ui.qs.get('q') || ''); } });
    });
    ui.liveSearch(document.getElementById('list-q'), draw);
})();
