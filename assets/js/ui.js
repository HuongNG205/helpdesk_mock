/* ==========================================================================
   Guidance mock - khung trang, thành phần giao diện dùng chung (GD.ui)
   Mỗi hàm trả về HTML giống hệt cấu trúc Blade của website (cùng tên class).
   ========================================================================== */
(function () {
    'use strict';
    var S = GD.store;
    var qs = new URLSearchParams(location.search);
    // ?as=guest|customer|staff|admin: tự đăng nhập trước khi vẽ trang (dùng khi nhập URL vào Figma)
    if (qs.has('as')) S.loginAs(qs.get('as'));

    var ui = { qs: qs, demo: qs.get('demo') || '', S: S };
    GD.ui = ui;

    function h(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function ico(name, size, cls) {
        size = size || 20;
        return '<svg class="icon icon-' + name + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" width="' + size + '" height="' + size + '" fill="' + (name === 'star' ? 'currentColor' : 'none') +
            '" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (GD.icons[name] || '') + '</svg>';
    }
    ui.h = h; ui.ico = ico;

    /* ---------- Thành phần nhỏ ---------- */
    ui.statusBadge = function (s) { return '<span class="badge badge-' + s + '"><i class="dot"></i>' + h(S.labels.STATUS[s]) + '</span>'; };
    ui.priorityBadge = function (p) { return '<span class="badge badge-' + p + '"><i class="dot"></i>' + h(S.labels.PRIORITY[p]) + '</span>'; };
    ui.roleChip = function (r) { return '<span class="chip chip-' + r + '">' + h(S.labels.ROLES[r]) + '</span>'; };
    ui.userStatusChip = function (blocked) { return '<span class="chip ' + (blocked ? 'chip-danger' : 'chip-success') + '">' + h(S.labels.USER_STATUS[blocked ? 1 : 0]) + '</span>'; };
    ui.initials = function (name) {
        var p = String(name || '').trim().split(/\s+/).filter(Boolean);
        if (!p.length) return '?';
        return (p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')).toUpperCase();
    };
    ui.avatar = function (name, size, tone) {
        size = size || 'md'; tone = tone || 1;
        return '<span class="avatar' + (size !== 'md' ? ' avatar-' + size : '') + ' avatar-' + tone + '" aria-hidden="true">' + h(ui.initials(name)) + '</span>';
    };
    ui.tone = function (id) { return (id % 4) + 1; };
    ui.stars = function (n) {
        n = +n || 0;
        var out = '<span class="stars" title="' + n + '/5" role="img" aria-label="' + n + ' trên 5 sao">';
        for (var i = 1; i <= 5; i++) {
            if (n >= i) out += '<span class="star star-on">' + ico('star', 16) + '</span>';
            else if (n >= i - 0.5) out += '<span class="star star-off">' + ico('star', 16) + '<span class="star-half-fill">' + ico('star', 16) + '</span></span>';
            else out += '<span class="star star-off">' + ico('star', 16) + '</span>';
        }
        return out + '</span>';
    };
    ui.startPage = function (role) { return role === 'customer' ? 'dashboard.html' : (role ? 'staff-tickets.html' : 'index.html'); };
    ui.ticketCard = function (t) {
        return '<a href="ticket.html?id=' + h(t.track_id) + '" class="ticket-card">' +
            '<div class="ticket-card-top"><span class="track-id">' + h(t.track_id) + '</span>' + ui.statusBadge(t.status) + '</div>' +
            '<h3>' + h(t.title) + '</h3>' +
            '<div class="ticket-meta"><span class="meta-item">' + ico('calendar', 14) + ' ' + S.fmtDate(t.created_at) + '</span>' + ui.stars(t.rating ? t.rating.stars : 0) +
            '<span class="meta-item">' + ico('message-square', 14) + ' ' + t.replies_count + ' phản hồi</span></div></a>';
    };
    ui.emptyState = function (icon, title, text, btn) {
        return '<div class="empty-state"><span class="empty-state-icon">' + ico(icon, 28) + '</span><h3>' + h(title) + '</h3>' + (text ? '<p>' + h(text) + '</p>' : '') + (btn || '') + '</div>';
    };
    ui.alert = function (type, msgs) {
        msgs = [].concat(msgs);
        return '<div class="alert alert-' + (type === 'ok' ? 'ok' : 'error') + '" role="' + (type === 'ok' ? 'status' : 'alert') + '">' + ico(type === 'ok' ? 'check-circle' : 'alert-triangle') +
            '<div class="alert-body">' + msgs.map(function (m) { return '<div>' + h(m) + '</div>'; }).join('') + '</div></div>';
    };
    ui.searchBox = function (o) {
        var v = o.value || '', variant = o.variant || 'page';
        var cls = variant === 'header' ? '' : (variant === 'hero' ? ' search-hero' : ' search-page');
        return '<form method="GET" action="' + h(o.action || '') + '" role="search" class="search' + cls + '">' + ico('search', 18) +
            '<input type="text" name="q" value="' + h(v) + '" placeholder="' + h(o.placeholder || 'Tìm kiếm') + '" aria-label="Tìm kiếm"' + (o.id ? ' id="' + o.id + '"' : '') + ' autocomplete="off">' +
            (variant === 'hero' ? '<button type="submit" class="btn btn-accent btn-lg">Tìm kiếm</button>' : (v ? '<a href="' + h(o.action || location.pathname) + '" class="search-clear" aria-label="Xóa tìm kiếm">' + ico('circle-x', 18) + '</a>' : '')) + '</form>';
    };
    ui.inlineSelect = function (o) {
        var opts = Object.keys(o.options).map(function (k) { return '<option value="' + h(k) + '"' + (String(o.value) === String(k) ? ' selected' : '') + '>' + h(o.options[k]) + '</option>'; }).join('');
        var cls = 'inline-select' + (o.badge ? ' badge badge-' + o.value : '') + (o.tone ? ' tone-' + o.tone : '');
        return '<span class="inline-select-form"><select class="' + cls + '" data-inline="' + h(o.name) + '" data-id="' + h(o.id) + '" aria-label="' + h(o.label) + '">' + opts + '</select></span>';
    };

    /* ---------- Phân trang (cùng markup với partial.pagination) ---------- */
    ui.paginate = function (list, per) {
        var page = Math.max(1, parseInt(qs.get('page') || '1', 10) || 1);
        var pages = Math.max(1, Math.ceil(list.length / per));
        if (page > pages) page = pages;
        return { items: list.slice((page - 1) * per, page * per), page: page, pages: pages, total: list.length, first: (page - 1) * per + 1 };
    };
    ui.pager = function (p) {
        if (p.pages <= 1) return '';
        var url = function (n) { var u = new URLSearchParams(location.search); u.set('page', n); return '?' + u.toString(); };
        var o = '<nav class="pagination" aria-label="Phân trang">';
        var dis = function (t, l) { return '<span class="pg pg-disabled" aria-disabled="true" aria-label="' + l + '">' + t + '</span>'; };
        var lnk = function (n, t, l) { return '<a href="' + url(n) + '" class="pg"' + (l ? ' aria-label="' + l + '"' : '') + '>' + t + '</a>'; };
        o += p.page === 1 ? dis('&lt;&lt;', 'Trang đầu') + dis('&lt;', 'Trang trước') : lnk(1, '&lt;&lt;', 'Trang đầu') + lnk(p.page - 1, '&lt;', 'Trang trước');
        var from = Math.max(1, p.page - 2), to = Math.min(p.pages, p.page + 2);
        if (from > 1) o += '<span class="pg pg-dots">...</span>';
        for (var i = from; i <= to; i++) o += i === p.page ? '<span class="pg pg-active" aria-current="page">' + i + '</span>' : lnk(i, i);
        if (to < p.pages) o += '<span class="pg pg-dots">...</span>';
        o += p.page === p.pages ? dis('&gt;', 'Trang sau') + dis('&gt;&gt;', 'Trang cuối') : lnk(p.page + 1, '&gt;', 'Trang sau') + lnk(p.pages, '&gt;&gt;', 'Trang cuối');
        return o + '</nav>';
    };

    /* ---------- Flash, toast, modal ---------- */
    ui.flash = function (msg, type) { sessionStorage.setItem('gd_flash', JSON.stringify({ msg: msg, type: type || 'success' })); };
    ui.toast = function (msg, type, ms) {
        var stack = document.getElementById('toast-stack');
        if (!stack) return;
        type = type || 'success';
        var el = document.createElement('div');
        el.className = 'toast toast-' + type; el.setAttribute('role', 'status');
        el.innerHTML = ico(type === 'error' ? 'alert-triangle' : 'check-circle') + '<span>' + h(msg) + '</span><button type="button" class="toast-close" aria-label="Đóng">' + ico('x', 16) + '</button>';
        var close = function () { if (el.parentNode) el.parentNode.removeChild(el); };
        el.querySelector('.toast-close').addEventListener('click', close);
        stack.appendChild(el);
        setTimeout(close, ms || 3500);
        return el;
    };
    ui.confirm = function (o) {
        return new Promise(function (resolve) {
            var bd = document.createElement('div');
            bd.className = 'modal-backdrop';
            bd.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + h(o.title) + '"><h3>' + h(o.title) + '</h3><p>' + h(o.body || '') + '</p>' +
                (o.field ? '<div class="field"><label class="field-label" for="modal-field">' + h(o.field.label) + '</label><input id="modal-field" class="input" placeholder="' + h(o.field.placeholder || '') + '"></div>' : '') +
                '<div class="modal-actions"><button type="button" class="btn btn-secondary" data-act="cancel">Hủy</button><button type="button" class="btn ' + (o.danger === false ? '' : 'btn-danger') + '" data-act="ok">' + h(o.confirmText || 'Xác nhận') + '</button></div></div>';
            document.body.appendChild(bd);
            var done = function (v) { document.removeEventListener('keydown', onKey); if (bd.parentNode) bd.parentNode.removeChild(bd); resolve(v); };
            var onKey = function (e) { if (e.key === 'Escape') done(false); };
            document.addEventListener('keydown', onKey);
            bd.addEventListener('click', function (e) { if (e.target === bd) done(false); });
            bd.querySelector('[data-act="cancel"]').addEventListener('click', function () { done(false); });
            bd.querySelector('[data-act="ok"]').addEventListener('click', function () { var f = bd.querySelector('#modal-field'); done(f ? (f.value || true) : true); });
            var first = bd.querySelector('#modal-field') || bd.querySelector('[data-act="cancel"]'); if (first) first.focus();
        });
    };

    /* ---------- Khung trang ---------- */
    var NAV = {
        admin: [['Danh sách Ticket', 'staff-tickets.html', 'tickets', 'ticket'], ['Danh sách User', 'users.html', 'users', 'users'], ['Thống kê', 'stats.html', 'stats', 'bar-chart'], ['Lịch sử hoạt động', 'activities.html', 'activities', 'history']],
        staff: [['Danh sách Ticket', 'staff-tickets.html', 'tickets', 'ticket'], ['Thống kê', 'stats.html', 'stats', 'bar-chart']],
        customer: [['Dashboard', 'dashboard.html', 'dashboard', 'layout-dashboard'], ['Danh sách Ticket', 'tickets.html', 'tickets', 'ticket'], ['Tạo Ticket', 'ticket-create.html', 'create', 'plus']]
    };

    function headerHtml(u, searchValue) {
        var action = u ? (u.role === 'customer' ? 'tickets.html' : 'staff-tickets.html') : 'index.html';
        var o = '<header class="header">' + (u ? '<button type="button" class="menu-toggle" aria-label="Mở menu">' + ico('menu') + '</button>' : '') +
            '<a href="' + (u ? ui.startPage(u.role) : 'index.html') + '" class="logo">Guidance</a>' +
            '<div class="header-search">' + ui.searchBox({ action: action, variant: 'header', value: searchValue, placeholder: 'Tìm giải pháp theo tiêu đề...' }) + '</div><div class="header-right">';
        if (!u) {
            o += '<a href="login.html" class="btn btn-auth">Đăng nhập</a><a href="register.html" class="btn btn-accent">Đăng ký</a>';
        } else {
            var notes = S.notifications(u.id), unread = S.unreadCount(u.id);
            o += '<details class="dropdown" id="notification-dropdown"><summary class="bell" aria-label="Thông báo">' + ico('bell', 22) + (unread > 0 ? '<span class="bell-count">' + unread + '</span>' : '') + '</summary>' +
                '<div class="dropdown-menu dropdown-menu-wide"><div class="dropdown-head">Thông báo</div><div class="dropdown-list">' +
                (notes.length ? notes.map(function (n) {
                    return '<a href="' + (n.ticket_id ? 'ticket.html?id=' + n.ticket_id : '#') + '" class="dropdown-item ' + (n.is_read ? 'read' : 'unread') + '">' + h(n.message) + '<small>' + S.fmtDateTime(n.created_at) + '</small></a>';
                }).join('') : '<p class="dropdown-empty">Chưa có thông báo.</p>') +
                '</div></div></details>' +
                '<details class="dropdown" id="user-dropdown"><summary class="username">' + ui.avatar(u.name, 'sm', 'gold') + '<span class="username-text">' + h(u.name) + '</span>' + ico('chevron-down', 16) + '</summary>' +
                '<div class="dropdown-menu"><div class="dropdown-user">' + ui.avatar(u.name, 'md', ui.tone(u.id)) + '<div><strong>' + h(u.name) + '</strong><span>' + h(u.email) + '</span></div></div>' +
                '<a href="account.html" class="dropdown-item">' + ico('user', 18) + ' Tài khoản</a>' +
                '<button type="button" class="dropdown-item is-danger" id="logout-btn">' + ico('log-out', 18) + ' Đăng xuất</button></div></details>';
        }
        return o + '</div></header>';
    }
    function sidebarHtml(u, active) {
        var o = '<nav class="sidebar" aria-label="Menu chính"><div class="sidebar-label">Menu</div>';
        NAV[u.role].forEach(function (m) {
            o += '<a href="' + m[1] + '" class="nav-item' + (m[2] === active ? ' active' : '') + '">' + ico(m[3]) + '<span>' + m[0] + '</span></a>';
        });
        return o + '<div class="sidebar-user">' + ui.avatar(u.name, 'md', ui.tone(u.id)) + '<div class="sidebar-user-info"><strong>' + h(u.name) + '</strong>' + ui.roleChip(u.role) + '</div></div></nav>';
    }
    function footerHtml() { return '<footer class="footer">Mọi thắc mắc về hệ thống cần được giải đáp vui lòng liên hệ Email: hotro@guidance.example</footer>'; }

    ui.render403 = function (msg) {
        var root = document.getElementById('app') || document.body;
        root.innerHTML = '<div class="auth-panel" style="min-height:100vh"><div class="auth-card center">' +
            '<span class="empty-state-icon" style="margin:0 auto 16px">' + ico('lock', 28) + '</span><h1 class="auth-title">403</h1><p class="auth-sub">' + h(msg || 'Bạn không có quyền truy cập trang này.') + '</p>' +
            '<a class="btn btn-lg" href="' + ui.startPage((S.current() || {}).role) + '">Về trang chính</a></div></div>';
    };

    /**
     * ui.mount({ active, roles, auth, aside, hero, guestOnly })
     * Trả về { view, aside, hero, user }: các phần tử để trang đổ nội dung vào.
     */
    ui.mount = function (o) {
        o = o || {};
        var u = S.current();
        if (o.guestOnly && u) { location.replace(ui.startPage(u.role)); return null; }
        if ((o.auth || o.roles) && !u) { location.replace('login.html'); return null; }
        if (o.roles && u && o.roles.indexOf(u.role) === -1) { ui.render403(); return null; }
        if (o.guestRedirect && u) { location.replace(ui.startPage(u.role)); return null; }

        document.body.className = u ? 'is-auth' : 'is-guest';
        var root = document.getElementById('app'); if (!root) { root = document.createElement('div'); root.id = 'app'; document.body.appendChild(root); }
        var q = qs.get('q') || '';
        root.innerHTML = headerHtml(u, q) + (o.hero ? '<div id="hero"></div>' : '') +
            '<div class="page' + (o.aside ? ' has-aside' : '') + '">' + (u ? sidebarHtml(u, o.active) : '') +
            '<main class="main"><div class="container"><div id="flash"></div><div id="view"></div></div></main>' + (o.aside ? '<aside class="aside" id="aside"></aside>' : '') + '</div>' +
            footerHtml() + (u ? '<div class="sidebar-backdrop"></div>' : '') + '<div class="toast-stack" id="toast-stack"></div>';
        var refs = { view: document.getElementById('view'), aside: document.getElementById('aside'), hero: document.getElementById('hero'), user: u, flash: document.getElementById('flash') };
        wire(u);
        var f = sessionStorage.getItem('gd_flash');
        if (f) { sessionStorage.removeItem('gd_flash'); try { var fo = JSON.parse(f); ui.toast(fo.msg, fo.type); } catch (e) { /* bỏ qua */ } }
        if (!/(^|&)nodemo=1/.test(location.search.slice(1))) demoSwitch(u);
        return refs;
    };

    function wire(u) {
        document.addEventListener('click', function (e) {
            Array.prototype.forEach.call(document.querySelectorAll('details.dropdown[open]'), function (d) { if (!d.contains(e.target)) d.open = false; });
        });
        var tg = document.querySelector('.menu-toggle');
        if (tg) tg.addEventListener('click', function () { document.body.classList.toggle('sidebar-open'); });
        var bd = document.querySelector('.sidebar-backdrop');
        if (bd) bd.addEventListener('click', function () { document.body.classList.remove('sidebar-open'); });
        var lo = document.getElementById('logout-btn');
        if (lo) lo.addEventListener('click', function () { S.logout(); ui.flash('Bạn đã đăng xuất.'); location.href = 'index.html'; });
        var bell = document.getElementById('notification-dropdown');
        if (bell && u) {
            var demoOpen = ui.demo === 'bell-open';
            var sent = false;
            bell.addEventListener('toggle', function () {
                if (!bell.open) {
                    Array.prototype.forEach.call(bell.querySelectorAll('.dropdown-item.unread'), function (el) { el.classList.replace('unread', 'read'); });
                    return;
                }
                if (sent || demoOpen) return; // chế độ demo giữ nguyên số đếm để chụp
                sent = true; S.markAllRead(u.id);
                var b = bell.querySelector('.bell-count'); if (b) b.remove();
            });
            if (demoOpen) bell.open = true;
        }
        if (ui.demo === 'user-menu') { var ud = document.getElementById('user-dropdown'); if (ud) ud.open = true; }
    }
    function demoSwitch(u) {
        var role = u ? u.role : 'guest';
        var el = document.createElement('div');
        el.className = 'demo-switch'; el.setAttribute('role', 'group'); el.setAttribute('aria-label', 'Chuyển vai trò (Demo)');
        el.innerHTML = '<span class="demo-switch-label">Demo</span>' + [['customer', 'Khách hàng', 'dashboard.html'], ['staff', 'Nhân viên', 'staff-tickets.html'], ['admin', 'Quản trị', 'users.html']].map(function (r) {
            return '<button type="button" data-role="' + r[0] + '" data-go="' + r[2] + '" class="' + (role === r[0] ? 'is-on' : '') + '">' + r[1] + '</button>';
        }).join('');
        el.addEventListener('click', function (e) {
            var b = e.target.closest('button[data-role]'); if (!b) return;
            S.loginAs(b.dataset.role); location.href = b.dataset.go;
        });
        document.body.appendChild(el);
    }

    /* ---------- Trình soạn thảo mô phỏng (contenteditable) ---------- */
    ui.rte = function (o) {
        var id = o.id || 'rte';
        var btn = function (cmd, label, title, arg) { return '<button type="button" class="rte-btn" data-cmd="' + cmd + '"' + (arg ? ' data-arg="' + arg + '"' : '') + ' title="' + title + '" aria-label="' + title + '">' + label + '</button>'; };
        return '<div class="rte" id="' + id + '-box"><div class="rte-toolbar">' +
            btn('formatBlock', 'H1', 'Tiêu đề 1', 'h1') + btn('formatBlock', 'H2', 'Tiêu đề 2', 'h2') + btn('formatBlock', 'H3', 'Tiêu đề 3', 'h3') + '<span class="rte-sep"></span>' +
            btn('bold', 'B', 'In đậm') + btn('italic', '<i>I</i>', 'In nghiêng') + btn('underline', '<u>U</u>', 'Gạch chân') + btn('strikeThrough', '<s>S</s>', 'Gạch ngang') + '<span class="rte-sep"></span>' +
            btn('formatBlock', ico('quote', 16), 'Trích dẫn', 'blockquote') + btn('formatBlock', ico('code', 16), 'Mã', 'pre') + '<span class="rte-sep"></span>' +
            btn('insertUnorderedList', ico('list', 16), 'Danh sách chấm') + btn('insertOrderedList', ico('list-ordered', 16), 'Danh sách số') + btn('createLink', ico('link', 16), 'Chèn liên kết') + btn('removeFormat', ico('x', 16), 'Xóa định dạng') +
            '</div><div class="rte-area" id="' + id + '" contenteditable="true" role="textbox" aria-multiline="true" data-placeholder="' + h(o.placeholder || 'Nhập nội dung...') + '">' + (o.value || '') + '</div></div>';
    };
    ui.rteInit = function (id) {
        var box = document.getElementById(id + '-box'), area = document.getElementById(id);
        if (!box) return;
        box.querySelector('.rte-toolbar').addEventListener('mousedown', function (e) { e.preventDefault(); });
        box.querySelector('.rte-toolbar').addEventListener('click', function (e) {
            var b = e.target.closest('.rte-btn'); if (!b) return;
            area.focus();
            var cmd = b.dataset.cmd, arg = b.dataset.arg;
            if (cmd === 'createLink') { var url = prompt('Nhập địa chỉ liên kết (https://...)'); if (!url) return; document.execCommand('createLink', false, url); return; }
            if (cmd === 'formatBlock') document.execCommand('formatBlock', false, '<' + arg + '>'); else document.execCommand(cmd, false, null);
            b.classList.toggle('is-on');
        });
        return { get: function () { return S.sanitize(area.innerHTML); }, text: function () { return (area.textContent || '').trim(); }, clear: function () { area.innerHTML = ''; }, set: function (v) { area.innerHTML = v; }, focus: function () { area.focus(); }, box: box, area: area };
    };


    /* ---------- Khung trang đăng nhập / đăng ký (layouts.guest) ---------- */
    ui.mountAuth = function () {
        var u = S.current();
        if (u) { location.replace(ui.startPage(u.role)); return null; }
        document.body.className = 'guest-body';
        var root = document.getElementById('app');
        root.innerHTML = '<div class="auth-split"><aside class="auth-brand"><a href="index.html" class="logo">Guidance</a>' +
            '<div class="auth-brand-body"><h2>Hỗ trợ nhanh, minh bạch, có lịch sử rõ ràng</h2><ul class="auth-benefits">' +
            '<li>' + ico('check-circle') + ' Theo dõi ticket theo mã duy nhất</li><li>' + ico('check-circle') + ' Nhận thông báo khi nhân viên phản hồi</li><li>' + ico('check-circle') + ' Đánh giá để chúng tôi phục vụ tốt hơn</li></ul></div>' +
            '<p class="auth-brand-foot">Guidance Helpdesk</p></aside>' +
            '<main class="auth-panel"><div class="auth-card"><div id="flash"></div><div id="view"></div></div></main></div><div class="toast-stack" id="toast-stack"></div>';
        if (!/(^|&)nodemo=1/.test(location.search.slice(1))) demoSwitch(null);
        return { view: document.getElementById('view'), flash: document.getElementById('flash') };
    };

    /* ---------- Bảng ticket (cùng cấu trúc partial.ticket_table; mock không có lọc/sắp xếp) ---------- */
    ui.ticketTable = function (items, mode, o) {
        o = o || {};
        var u = S.current(), staff = mode === 'staff';
        var th = function (l) { return '<th>' + l + '</th>'; };
        var head = '<tr>' + th('Mã Ticket') + th('Tiêu đề') + (staff ? th('Người tạo') : th('Trạng thái')) + th('Mức độ ưu tiên') + th('Ngày tạo') + (staff ? th('Trạng thái') + th('Ngày cập nhật') : '') + th('Rating') + th('Hoạt động') + '</tr>';
        var rows = items.map(function (t, i) {
            var c = t.customer || { name: '?', id: 0 };
            var r = '<tr' + (o.highlightFirst && i === 0 ? ' class="is-highlight"' : '') + '>' +
                '<td data-label="Mã Ticket"><span class="mono">' + h(t.track_id) + '</span></td>' +
                '<td data-label="Tiêu đề" class="cell-title"><a href="ticket.html?id=' + h(t.track_id) + '">' + h(t.title) + '</a></td>';
            if (staff) r += '<td data-label="Người tạo"><span class="cell-user">' + ui.avatar(c.name, 'sm', ui.tone(c.id)) + h(c.name) + '</span></td>';
            else r += '<td data-label="Trạng thái">' + ui.statusBadge(t.status) + '</td>';
            r += '<td data-label="Mức độ ưu tiên">' + ui.priorityBadge(t.priority) + '</td><td data-label="Ngày tạo">' + S.fmtDate(t.created_at) + '</td>';
            if (staff) {
                r += '<td data-label="Trạng thái"><span class="status-cell">' + (S.can.update(t, u) ? ui.inlineSelect({ name: 'status', id: t.id, value: t.status, options: S.labels.STATUS, label: 'Trạng thái ' + t.track_id, badge: true }) : ui.statusBadge(t.status)) + '</span></td>' +
                    '<td data-label="Ngày cập nhật">' + S.fmtDate(t.updated_at) + '</td>';
            }
            r += '<td data-label="Rating">' + ui.stars(t.rating ? t.rating.stars : 0) + '</td><td class="nowrap">' +
                (S.can.update(t, u) ? '<a href="ticket-edit.html?id=' + h(t.track_id) + '" class="act-edit">Sửa</a>' : '') +
                (S.can.remove(t, u) ? '<button type="button" class="act-del" data-del="' + t.id + '">Xóa</button>' : '') + '</td></tr>';
            return r;
        }).join('');
        return '<div class="table-wrap"><table class="data-table"><thead>' + head + '</thead><tbody>' + (rows || '<tr><td colspan="10" class="empty">Không có ticket nào.</td></tr>') + '</tbody></table></div>';
    };
    ui.bindTicketTable = function (root, refresh) {
        root.addEventListener('click', function (e) {
            var b = e.target.closest('[data-del]'); if (!b) return;
            var id = b.dataset.del, t = S.ticket(id);
            ui.confirm({ title: 'Xóa ticket này?', body: 'Ticket ' + t.track_id + ' và các phản hồi sẽ bị xóa. Thao tác này không thể hoàn tác.', confirmText: 'Xóa' }).then(function (ok) {
                if (!ok) return;
                var r = S.deleteTicket(id);
                if (r.ok) { ui.toast('Đã xóa ticket ' + r.ticket.track_id + '.'); refresh(); } else ui.toast(r.error, 'error');
            });
        });
        root.addEventListener('change', function (e) {
            var s = e.target.closest('select[data-inline="status"]'); if (!s) return;
            var r = S.updateTicket(s.dataset.id, { status: s.value });
            if (r.ok) ui.toast('Đã cập nhật ticket ' + r.ticket.track_id + '.'); else ui.toast(r.error, 'error');
            refresh();
        });
    };
    /* Tìm kiếm ngay khi gõ (thay cho trang kết quả riêng) */
    ui.liveSearch = function (input, onChange) {
        if (!input) return;
        var form = input.closest('form'); if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });
        input.addEventListener('input', function () {
            qs.set('q', input.value); qs.delete('page');
            history.replaceState(null, '', '?' + qs.toString());
            onChange(input.value);
        });
    };

})();
