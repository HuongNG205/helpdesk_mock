(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mount({ roles: ['customer'], active: 'tickets' });
    if (!m) return;
    var u = m.user, q = ui.qs.get('q') || '';
    m.view.innerHTML = '<div class="page-head"><h1 class="page-title">Danh sách Ticket</h1><a href="ticket-create.html" class="btn">' + ico('plus', 18) + ' Tạo Ticket</a></div>' +
        '<div class="toolbar">' + ui.searchBox({ action: 'tickets.html', value: q, placeholder: 'Tìm theo mã, tiêu đề hoặc trạng thái', id: 'list-q' }) + '</div><div id="tbl"></div>';
    var box = document.getElementById('tbl');
    function draw(v) {
        var list = ui.demo === 'empty' ? [] : S.tickets(u, { q: v });
        var p = ui.paginate(list, 10);
        box.innerHTML = ui.ticketTable(p.items, 'customer', { highlightFirst: ui.demo === 'highlight' }) + '<div class="pager">' + ui.pager(p) + '</div>';
        if (!p.items.length) box.querySelector('td.empty').innerHTML = 'Không có ticket nào.<div style="margin-top:16px"><a class="btn" href="ticket-create.html">' + ico('plus', 18) + ' Tạo Ticket đầu tiên</a></div>';
    }
    draw(q);
    ui.bindTicketTable(box, function () { draw(ui.qs.get('q') || ''); });
    ui.liveSearch(document.getElementById('list-q'), draw);
    if (ui.demo === 'modal-delete') { var first = S.tickets(u)[0]; if (first) box.querySelector('[data-del="' + first.id + '"]').click(); }
})();
