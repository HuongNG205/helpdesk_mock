(function () {
    var ui = GD.ui, S = ui.S, h = ui.h;
    var m = ui.mount({ roles: ['staff', 'admin'], active: 'tickets' });
    if (!m) return;
    var u = m.user, q = ui.qs.get('q') || '';
    m.view.innerHTML = '<div class="page-head"><h1 class="page-title">Danh sách Ticket</h1></div>' +
        '<div class="toolbar">' + ui.searchBox({ action: 'staff-tickets.html', value: q, placeholder: 'Tìm theo mã, tiêu đề hoặc trạng thái', id: 'list-q' }) + '</div><div id="tbl"></div>';
    var box = document.getElementById('tbl');
    function draw(v) {
        var list = S.tickets(u, { all: true, q: v, sortBy: 'updated' });
        var p = ui.paginate(list, 10);
        box.innerHTML = ui.ticketTable(p.items, 'staff', { highlightFirst: ui.demo === 'highlight' }) + '<div class="pager">' + ui.pager(p) + '</div>';
        if (ui.demo === 'status-menu') {
            var cell = box.querySelector('.status-cell');
            if (cell) cell.insertAdjacentHTML('beforeend', '<div class="dropdown-menu" style="left:0;right:auto;top:calc(100% + 6px);min-width:200px">' +
                Object.keys(S.labels.STATUS).map(function (k) { return '<div class="dropdown-item">' + ui.statusBadge(k) + '</div>'; }).join('') + '</div>');
        }
    }
    draw(q);
    ui.bindTicketTable(box, function () { draw(ui.qs.get('q') || ''); });
    ui.liveSearch(document.getElementById('list-q'), draw);
})();
