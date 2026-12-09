/* ==========================================================================
   Guidance mock - dữ liệu giả + luật nghiệp vụ (localStorage "guidance_mock_v1")
   Script thường, không dùng ES module. Namespace: window.GD.store
   "Hôm nay" của mock được neo ở 28/11/2026 để thống kê tháng 11/2026 luôn có dữ liệu.
   ========================================================================== */
(function () {
    'use strict';
    window.GD = window.GD || {};

    var KEY = 'guidance_mock_v1';
    var SESSION = 'guidance_mock_session';
    var ATTEMPTS = 'guidance_mock_attempts';

    var STATUS = { new: 'Chờ giải quyết', in_progress: 'Đang giải quyết', solved: 'Đã giải quyết', closed: 'Đóng' };
    var PRIORITY = { low: 'Thấp', medium: 'Trung bình', high: 'Cao' };
    var ROLES = { customer: 'Khách hàng', staff: 'Nhân viên', admin: 'Quản trị viên' };
    var USER_STATUS = { 0: 'Hoạt động', 1: 'Đã chặn' };
    var ACTIVITIES = {
        register: 'Đăng ký', login: 'Đăng nhập', logout: 'Đăng xuất', create_ticket: 'Tạo Ticket',
        update_ticket: 'Cập nhật Ticket', delete_ticket: 'Xóa Ticket', reply_ticket: 'Phản hồi Ticket',
        rate_ticket: 'Đánh giá Ticket', update_account: 'Cập nhật tài khoản', change_password: 'Đổi mật khẩu',
        block_user: 'Chặn User', unblock_user: 'Bỏ chặn User', delete_user: 'Xóa User'
    };
    var DEMO = { customer: 5, staff: 2, admin: 1 };

    /* ---------- Tiện ích ---------- */
    function pad(n) { return n < 10 ? '0' + n : '' + n; }
    function iso(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00'; }
    function parse(s) { return new Date(s); }
    function fmtDate(s) { var d = parse(s); return pad(d.getDate()) + '/' + pad(d.getMonth() + 1) + '/' + d.getFullYear(); }
    function fmtDateTime(s) { var d = parse(s); return fmtDate(s) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); }
    function now() {
        var r = new Date();
        return new Date(2026, 10, 28, r.getHours(), r.getMinutes(), 0);
    }
    function mulberry(a) {
        return function () {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            var t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }
    function stripTags(html) { var d = document.createElement('div'); d.innerHTML = html; return (d.textContent || '').trim(); }
    function noAccent(s) { return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase(); }

    /* ---------- Sanitize HTML (danh sách thẻ cho phép như HtmlSanitizer của website) ---------- */
    var ALLOWED = ['P', 'H1', 'H2', 'H3', 'BR', 'STRONG', 'B', 'EM', 'I', 'U', 'S', 'STRIKE', 'SPAN', 'A', 'UL', 'OL', 'LI', 'BLOCKQUOTE', 'PRE', 'CODE'];
    function sanitize(html) {
        var doc = new DOMParser().parseFromString('<div id="r">' + (html || '') + '</div>', 'text/html');
        var root = doc.getElementById('r');
        (function walk(node) {
            Array.prototype.slice.call(node.childNodes).forEach(function (c) {
                if (c.nodeType === 8) { node.removeChild(c); return; }
                if (c.nodeType !== 1) return;
                if (ALLOWED.indexOf(c.tagName) === -1) {
                    if (['SCRIPT', 'STYLE', 'IFRAME', 'OBJECT', 'EMBED'].indexOf(c.tagName) !== -1) { node.removeChild(c); return; }
                    walk(c);
                    while (c.firstChild) node.insertBefore(c.firstChild, c);
                    node.removeChild(c);
                    return;
                }
                var keep = {};
                if (c.tagName === 'A') {
                    var h = c.getAttribute('href') || '';
                    if (/^(https?:|mailto:)/i.test(h)) { keep.href = h; keep.target = '_blank'; keep.rel = 'nofollow noopener'; }
                }
                var cls = (c.getAttribute('class') || '').split(/\s+/).filter(function (x) { return /^ql-align-/.test(x); }).join(' ');
                if (cls) keep['class'] = cls;
                Array.prototype.slice.call(c.attributes).forEach(function (a) { c.removeAttribute(a.name); });
                Object.keys(keep).forEach(function (k) { c.setAttribute(k, keep[k]); });
                walk(c);
            });
        })(root);
        return root.innerHTML;
    }

    /* ---------- Seed ---------- */
    var CUSTOMER_NAMES = ['Nguyễn Minh Anh', 'Phạm Gia Huy', 'Võ Khánh Linh', 'Bùi Thanh Tùng', 'Đỗ Ngọc Mai', 'Ngô Quang Vinh', 'Lý Hải Yến', 'Phan Đức Long', 'Trịnh Bảo Châu', 'Vũ Hoàng Nam'];
    var CUSTOMER_EMAIL = ['minhanh', 'giahuy', 'khanhlinh', 'thanhtung', 'ngocmai', 'quangvinh', 'haiyen', 'duclong', 'baochau', 'hoangnam'];
    var TITLES = [
        'Không thể đặt lại mật khẩu qua email', 'Ứng dụng báo lỗi 500 khi tải báo cáo', 'Đồng bộ dữ liệu bị chậm vào giờ cao điểm',
        'Cần thêm quyền truy cập cho thành viên mới', 'Email thông báo bị vào hộp thư rác', 'Không xuất được hóa đơn dạng PDF',
        'Giao diện bị vỡ trên trình duyệt Safari', 'Yêu cầu khôi phục dữ liệu đã xóa nhầm', 'Thanh toán thành công nhưng chưa kích hoạt gói',
        'Không tải được tệp đính kèm trong hóa đơn', 'Thông tin cá nhân hiển thị sai tên', 'Cần hướng dẫn tích hợp với hệ thống kế toán',
        'Tìm kiếm không trả về kết quả mong đợi', 'Tài khoản bị đăng xuất liên tục', 'Mã giảm giá không áp dụng được',
        'Lỗi font chữ khi in báo cáo', 'Đề nghị thay đổi địa chỉ nhận hóa đơn', 'Màn hình đăng nhập quay mãi không vào được',
        'Số liệu thống kê tháng trước không khớp', 'Yêu cầu gia hạn thời hạn sử dụng', 'Không nhận được mã xác thực hai bước',
        'Nút gửi trả lời bị vô hiệu hóa', 'Phản hồi của nhân viên chưa hiển thị', 'Đổi số điện thoại liên hệ trên hồ sơ',
        'Lỗi 404 khi mở liên kết trong email', 'Tốc độ tải trang rất chậm trên điện thoại', 'Cần xuất danh sách ticket ra Excel',
        'Âm thanh thông báo không phát', 'Không thể cập nhật ảnh đại diện', 'Hóa đơn bị gửi trùng hai lần',
        'Yêu cầu hỗ trợ cài đặt phiên bản mới', 'Biểu đồ hiển thị sai múi giờ', 'Tài khoản bị khóa không rõ lý do',
        'Cần xác nhận đã nhận được hồ sơ', 'Lỗi khi chèn liên kết trong nội dung ticket', 'Không đăng ký được bằng email công ty',
        'Đề nghị xuất báo cáo theo quý', 'Thời gian phản hồi quá lâu', 'Quên tên đăng nhập đã đăng ký',
        'Không in được phiếu hỗ trợ', 'Xin hướng dẫn sao lưu dữ liệu', 'Báo giá cho gói doanh nghiệp'
    ];
    var BODIES = [
        '<p>Chào bộ phận hỗ trợ, em gặp lỗi như tiêu đề đã nêu từ sáng nay. Em đã thử khởi động lại và dùng trình duyệt khác nhưng vẫn chưa được.</p><p>Mong anh/chị kiểm tra giúp em ạ.</p>',
        '<p>Hệ thống báo lỗi khi em thao tác lần thứ hai. Các bước em đã thử:</p><ol><li>Đăng xuất rồi đăng nhập lại</li><li>Xóa bộ nhớ đệm của trình duyệt</li></ol><p>Cảm ơn anh/chị.</p>',
        '<p>Tình trạng này lặp lại nhiều lần trong tuần. Em đính kèm thông tin để anh/chị tiện kiểm tra:</p><ul><li>Thiết bị: máy tính xách tay</li><li>Trình duyệt: Chrome mới nhất</li></ul>'
    ];
    var STAFF_REPLIES = [
        '<p>Chào bạn, bên mình đã nhận được thông tin và đang kiểm tra. Bạn vui lòng chờ trong ít phút nhé.</p>',
        '<p>Chào bạn, bên mình đã kiểm tra và thấy tài khoản bị khóa tạm thời do nhập sai nhiều lần. Mình đã mở khóa, bạn vui lòng thử đăng nhập lại và báo kết quả nhé.</p>',
        '<p>Bên mình đã xử lý xong yêu cầu của bạn. Nếu còn vấn đề, bạn cứ trả lời trong ticket này nhé.</p>'
    ];
    var CUST_REPLIES = [
        '<p>Cảm ơn anh, em đã thử lại và đăng nhập được rồi ạ.</p>',
        '<p>Em vẫn gặp lỗi, em gửi thêm thông tin ở trên ạ.</p>',
        '<p>Em xác nhận vấn đề đã được giải quyết, cảm ơn bên mình nhiều.</p>'
    ];
    var STAFF_IDS = [2, 3, 4];

    function seed() {
        var rnd = mulberry(20261128);
        var pick = function (a) { return a[Math.floor(rnd() * a.length)]; };
        var db = { users: [], tickets: [], replies: [], ratings: [], activities: [], seq: {} };
        var uid = 0, tid = 0, rid = 0, gid = 0, aid = 0;
        function addUser(name, email, role, createdAt, blocked, reason) {
            db.users.push({ id: ++uid, name: name, email: email, password: '123456', role: role, is_blocked: blocked ? 1 : 0, blocked_reason: reason || null, created_at: createdAt });
        }
        addUser('Lê Thu Hà', 'thuha@example.com', 'admin', '2026-09-01T08:00:00');
        addUser('Trần Quốc Bảo', 'quocbao@example.com', 'staff', '2026-09-02T08:00:00');
        addUser('Đặng Thùy Dương', 'thuyduong@example.com', 'staff', '2026-09-02T08:30:00');
        addUser('Hoàng Anh Tuấn', 'anhtuan@example.com', 'staff', '2026-09-03T08:00:00');
        CUSTOMER_NAMES.forEach(function (n, i) {
            addUser(n, CUSTOMER_EMAIL[i] + '@example.com', 'customer', '2026-09-' + pad(5 + i) + 'T09:00:00', i === 1, i === 1 ? 'Vi phạm quy định sử dụng' : null);
        });

        var codes = {};
        function code() {
            var L = 'ABCDEFGHJKLMNPQRSTUVWXYZ', c;
            do {
                c = '';
                for (var i = 0; i < 3; i++) c += L[Math.floor(rnd() * L.length)];
                c += '-' + (100 + Math.floor(rnd() * 900)) + '-';
                for (i = 0; i < 3; i++) c += L[Math.floor(rnd() * L.length)];
            } while (codes[c]);
            codes[c] = 1;
            return c;
        }
        function addTicket(o) {
            var t = {
                id: ++tid, track_id: o.track || code(), customer_id: o.customer, title: o.title, message: o.message || pick(BODIES),
                priority: o.priority, status: o.status, closed_at: null, created_at: o.created, updated_at: o.created
            };
            codes[t.track_id] = 1;
            db.tickets.push(t);
            return t;
        }
        function addReply(t, userId, msg, at) {
            db.replies.push({ id: ++rid, ticket_id: t.id, user_id: userId, message: msg, created_at: at });
            if (at > t.updated_at) t.updated_at = at;
        }
        function addRating(t, stars, at) {
            db.ratings.push({ id: ++gid, ticket_id: t.id, user_id: t.customer_id, stars: stars, created_at: at });
            if (at > t.updated_at) t.updated_at = at;
        }
        var fixedBody = '<p>Chào bộ phận hỗ trợ, em đã đổi mật khẩu sáng nay nhưng không đăng nhập lại được. Em đã thử: 1) đặt lại mật khẩu 2) dùng trình duyệt khác. Mong anh/chị kiểm tra giúp.</p>';
        var t1 = addTicket({ track: 'KQH-482-TZM', customer: 5, title: 'Không thể đăng nhập sau khi đổi mật khẩu', message: fixedBody, priority: 'medium', status: 'in_progress', created: '2026-11-12T09:15:00' });
        addReply(t1, 2, STAFF_REPLIES[0], '2026-11-12T10:05:00');
        addReply(t1, 5, '<p>Em vẫn không vào được, nhờ anh kiểm tra giúp em ạ.</p>', '2026-11-12T11:20:00');
        addReply(t1, 2, STAFF_REPLIES[1], '2026-11-13T08:40:00');
        var t2 = addTicket({ track: 'PLD-317-WXC', customer: 5, title: 'Hóa đơn tháng 10 bị tính sai phí dịch vụ', priority: 'high', status: 'solved', created: '2026-11-05T14:20:00' });
        addReply(t2, 3, STAFF_REPLIES[0], '2026-11-05T15:00:00');
        addReply(t2, 3, STAFF_REPLIES[2], '2026-11-06T09:10:00');
        addRating(t2, 4, '2026-11-06T10:00:00');
        var t3 = addTicket({ track: 'MNB-905-HGT', customer: 5, title: 'Không nhận được email xác nhận tạo ticket', priority: 'low', status: 'new', created: '2026-11-28T08:30:00' });
        var t4 = addTicket({ track: 'RTY-640-UIO', customer: 5, title: 'Trang thống kê tải rất chậm vào buổi sáng', priority: 'medium', status: 'closed', created: '2026-11-02T08:10:00' });
        addReply(t4, 4, STAFF_REPLIES[0], '2026-11-02T09:00:00');
        addReply(t4, 4, STAFF_REPLIES[2], '2026-11-03T10:30:00');
        addReply(t4, 5, CUST_REPLIES[2], '2026-11-03T14:00:00');
        addRating(t4, 5, '2026-11-03T14:30:00');
        t4.closed_at = '2026-11-04T09:00:00'; t4.updated_at = '2026-11-04T09:00:00';

        var closedFixed = [
            ['ZXC-128-QWE', 'Cần đổi tên hiển thị trên tài khoản', 3], ['ASD-773-FGH', 'Yêu cầu xóa tài khoản và dữ liệu cá nhân', 5],
            ['JKL-254-BNM', 'Lỗi hiển thị khi trả lời ticket trên điện thoại', 4], ['QAZ-419-WSX', 'Làm sao theo dõi trạng thái ticket đã gửi?', 5],
            ['EDC-836-RFV', 'Ticket bị chuyển sai mức ưu tiên', 3], ['TGB-562-YHN', 'Muốn đánh giá lại ticket đã đóng', 4]
        ];
        var plan = [];
        for (var i = 0; i < 14; i++) plan.push('new');
        for (i = 0; i < 14; i++) plan.push('in_progress');
        for (i = 0; i < 9; i++) plan.push('solved');
        for (i = 0; i < 3; i++) plan.push('closed');
        var pri = ['low', 'medium', 'medium', 'high'];
        var custIds = [5, 7, 8, 9, 10, 11, 12, 13, 14];
        var ti = 0;
        function dayOf(n) { // trải đều từ 01/10 đến 27/11, phần lớn tháng 11
            var base = n % 5 === 0 ? new Date(2026, 9, 1 + Math.floor(rnd() * 30)) : new Date(2026, 10, 1 + Math.floor(rnd() * 27));
            base.setHours(8 + Math.floor(rnd() * 9), Math.floor(rnd() * 60), 0, 0);
            return iso(base);
        }
        function finish(t, withRating) {
            var staff = pick(STAFF_IDS);
            var c = parse(t.created_at);
            var at1 = iso(new Date(c.getTime() + 3600e3 * (1 + rnd() * 3)));
            if (t.status !== 'new') {
                addReply(t, staff, pick(STAFF_REPLIES), at1);
                if (rnd() > .4) addReply(t, t.customer_id, pick(CUST_REPLIES), iso(new Date(parse(at1).getTime() + 3600e3 * (1 + rnd() * 5))));
                if (rnd() > .5) addReply(t, staff, pick(STAFF_REPLIES), iso(new Date(parse(t.updated_at).getTime() + 3600e3 * (2 + rnd() * 6))));
            }
            if (withRating) {
                var r = rnd() < .65 ? (rnd() < .5 ? 5 : 4) : 3 - Math.floor(rnd() * 2);
                addRating(t, r, iso(new Date(parse(t.updated_at).getTime() + 3600e3 * 2)));
            }
            if (t.status === 'closed') t.closed_at = iso(new Date(parse(t.updated_at).getTime() + 3600e3 * 5));
            if (t.closed_at && t.closed_at > t.updated_at) t.updated_at = t.closed_at;
        }
        closedFixed.forEach(function (c, k) {
            var cust = custIds[k % custIds.length];
            var t = addTicket({ track: c[0], customer: cust, title: c[1], priority: pick(pri), status: 'closed', created: dayOf(k + 1) });
            finish(t, false);
            addRating(t, c[2], iso(new Date(parse(t.updated_at).getTime() + 3600e3)));
            if (t.closed_at && t.closed_at > t.updated_at) t.updated_at = t.closed_at;
        });
        plan.forEach(function (st) {
            var cust = rnd() < .28 ? 5 : pick(custIds);
            var t = addTicket({ customer: cust, title: TITLES[ti % TITLES.length], priority: pick(pri), status: st, created: dayOf(ti) });
            ti++;
            finish(t, st === 'solved' ? rnd() < .6 : (st === 'closed'));
        });

        db.seq = { user: uid, ticket: tid, reply: rid, rating: gid, activity: aid };
        var acts = [
            ['register', 5, null, null, '2026-09-05T09:00:00'], ['login', 5, null, null, '2026-11-12T09:00:00'],
            ['create_ticket', 5, 1, 'Bạn đã tạo ticket KQH-482-TZM: Không thể đăng nhập sau khi đổi mật khẩu', '2026-11-12T09:15:00'],
            ['reply_ticket', 5, 1, 'Trần Quốc Bảo đã phản hồi ticket KQH-482-TZM của bạn.', '2026-11-13T08:40:00'],
            ['update_ticket', 5, 2, 'Trần Quốc Bảo đã chuyển ticket PLD-317-WXC của bạn sang trạng thái “Đã giải quyết”.', '2026-11-06T09:10:00'],
            ['create_ticket', 5, 3, 'Bạn đã tạo ticket MNB-905-HGT: Không nhận được email xác nhận tạo ticket', '2026-11-28T08:30:00'],
            ['rate_ticket', 5, 4, 'Bạn đã đánh giá ticket RTY-640-UIO.', '2026-11-03T14:30:00'],
            ['login', 2, null, null, '2026-11-13T08:00:00'], ['login', 1, null, null, '2026-11-27T08:00:00'],
            ['block_user', 1, null, 'Admin đã chặn tài khoản Phạm Gia Huy.', '2026-11-20T10:00:00']
        ];
        var unreadIds = { 4: true, 5: true };
        acts.forEach(function (a, idx) {
            db.activities.push({ id: ++aid, action: a[0], user_id: a[1], ticket_id: a[2], message: a[3], notify_user_id: a[3] && a[0] !== 'block_user' ? a[1] : null, is_read: !unreadIds[idx + 1], created_at: a[4] });
        });
        db.seq.activity = aid;
        return db;
    }

    /* ---------- Lưu trữ ---------- */
    var db = null;
    function load() {
        if (db) return db;
        try { db = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { db = null; }
        if (!db || !db.users) { db = seed(); save(); }
        return db;
    }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { /* bỏ qua */ } }
    function reset() { db = null; localStorage.removeItem(KEY); localStorage.removeItem(SESSION); localStorage.removeItem(ATTEMPTS); sessionStorage.removeItem('gd_flash'); load(); }

    function nextId(k) { load(); db.seq[k] = (db.seq[k] || 0) + 1; return db.seq[k]; }
    function user(id) { return load().users.filter(function (u) { return u.id === +id; })[0] || null; }
    function current() { var id = localStorage.getItem(SESSION); var u = id ? user(id) : null; return u && !u.is_blocked ? u : null; }
    function log(action, userId, ticketId, message, notify) {
        load().activities.push({ id: nextId('activity'), action: action, user_id: userId, ticket_id: ticketId || null, message: message || null, notify_user_id: notify || null, is_read: false, created_at: iso(now()) });
    }

    /* ---------- Xác thực ---------- */
    function attemptsFor(key) {
        var all = {}; try { all = JSON.parse(localStorage.getItem(ATTEMPTS) || '{}'); } catch (e) { all = {}; }
        var t = Date.now();
        all[key] = (all[key] || []).filter(function (x) { return t - x < 60000; });
        return { all: all, list: all[key] };
    }
    function login(email, password) {
        load();
        var key = (email || '').toLowerCase();
        var a = attemptsFor(key);
        if (a.list.length >= 5) {
            var wait = Math.max(1, 60 - Math.floor((Date.now() - a.list[0]) / 1000));
            return { ok: false, throttle: wait, error: 'Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ' + wait + ' giây.' };
        }
        var u = load().users.filter(function (x) { return x.email.toLowerCase() === key; })[0];
        if (!u || u.password !== password) {
            a.list.push(Date.now()); a.all[key] = a.list; localStorage.setItem(ATTEMPTS, JSON.stringify(a.all));
            return { ok: false, error: 'Email hoặc mật khẩu không đúng.' };
        }
        if (u.is_blocked) return { ok: false, error: 'Tài khoản của bạn đã bị khóa. Lý do: ' + (u.blocked_reason || 'Không rõ') + '.' };
        localStorage.setItem(SESSION, u.id);
        log('login', u.id); save();
        return { ok: true, user: u };
    }
    function loginAs(role) {
        load();
        if (role === 'guest') { localStorage.removeItem(SESSION); return null; }
        var u = user(DEMO[role]); if (u) localStorage.setItem(SESSION, u.id); return u;
    }
    function logout() { var u = current(); if (u) { log('logout', u.id); save(); } localStorage.removeItem(SESSION); }
    function register(name, email, password) {
        load();
        if (!name || !email || !password) return { ok: false, error: 'Vui lòng nhập đầy đủ thông tin.' };
        if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: 'Email không hợp lệ.' };
        if (password.length < 6) return { ok: false, error: 'Mật khẩu phải có ít nhất 6 ký tự.' };
        if (db.users.some(function (u) { return u.email.toLowerCase() === email.toLowerCase(); })) return { ok: false, error: 'Email này đã được sử dụng.' };
        var u = { id: nextId('user'), name: name.trim(), email: email.trim(), password: password, role: 'customer', is_blocked: 0, blocked_reason: null, created_at: iso(now()) };
        db.users.push(u); log('register', u.id); localStorage.setItem(SESSION, u.id); save();
        return { ok: true, user: u };
    }

    /* ---------- Chính sách (TicketPolicy) ---------- */
    var isStaff = function (u) { return !!u && (u.role === 'staff' || u.role === 'admin'); };
    var can = {
        view: function (t, u) { if (!t) return false; if (t.status === 'closed') return true; return !!u && (isStaff(u) || u.id === t.customer_id); },
        reply: function (t, u) { return !!u && t.status !== 'closed' && (isStaff(u) || u.id === t.customer_id); },
        update: function (t, u) { return isStaff(u); },
        updateContent: function (t, u) { return !!u && u.role === 'admin'; },
        rate: function (t, u) { return !!u && u.role === 'customer' && u.id === t.customer_id && ['in_progress', 'solved', 'closed'].indexOf(t.status) !== -1; },
        remove: function (t, u) { return !!u && (isStaff(u) || u.id === t.customer_id); }
    };

    /* ---------- Ticket ---------- */
    var KEYS = { progress: 'KQH-482-TZM', solved: 'PLD-317-WXC', new: 'MNB-905-HGT', closed: 'RTY-640-UIO' };
    function decorate(t) {
        if (!t) return null;
        var d = load();
        var c = Object.assign({}, t);
        c.customer = user(t.customer_id);
        c.rating = d.ratings.filter(function (r) { return r.ticket_id === t.id; })[0] || null;
        c.replies = d.replies.filter(function (r) { return r.ticket_id === t.id; }).sort(function (a, b) { return a.created_at < b.created_at ? -1 : 1; }).map(function (r) { return Object.assign({}, r, { user: user(r.user_id) }); });
        c.replies_count = c.replies.length;
        return c;
    }
    function ticket(idOrTrack) {
        var d = load(), k = KEYS[idOrTrack] || idOrTrack;
        var t = d.tickets.filter(function (x) { return String(x.id) === String(k) || x.track_id === k; })[0];
        return decorate(t);
    }
    function ticketsFor(u, opt) {
        opt = opt || {};
        var list = load().tickets.filter(function (t) { return opt.all ? isStaff(u) || t.customer_id === (u && u.id) : (u && t.customer_id === u.id); });
        if (opt.userId) list = load().tickets.filter(function (t) { return t.customer_id === +opt.userId; });
        list = list.map(decorate);
        if (opt.q) {
            var q = noAccent(opt.q);
            list = list.filter(function (t) { return noAccent(t.track_id + ' ' + t.title + ' ' + STATUS[t.status] + ' ' + t.status).indexOf(q) !== -1; });
        }
        var by = opt.sortBy === 'updated' ? 'updated_at' : 'created_at';
        return list.sort(function (a, b) { return a[by] < b[by] ? 1 : a[by] > b[by] ? -1 : b.id - a.id; });
    }
    function publicClosed(q) {
        var list = load().tickets.filter(function (t) { return t.status === 'closed'; }).map(decorate);
        if (q) { var n = noAccent(q); list = list.filter(function (t) { return noAccent(t.title).indexOf(n) !== -1; }); }
        return list.sort(function (a, b) { return a.created_at < b.created_at ? 1 : -1; });
    }
    function genCode() {
        var L = 'ABCDEFGHJKLMNPQRSTUVWXYZ', c, d = load();
        do {
            c = '';
            for (var i = 0; i < 3; i++) c += L[Math.floor(Math.random() * L.length)];
            c += '-' + (100 + Math.floor(Math.random() * 900)) + '-';
            for (i = 0; i < 3; i++) c += L[Math.floor(Math.random() * L.length)];
        } while (d.tickets.some(function (t) { return t.track_id === c; }));
        return c;
    }
    function notify(userId, message, ticketId, action) {
        var u = user(userId); if (!u || u.role !== 'customer') return;
        log(action, userId, ticketId, message, userId);
    }
    function createTicket(o) {
        var u = current();
        if (!u || u.role !== 'customer') return { ok: false, error: 'Chỉ khách hàng mới được tạo ticket.' };
        var errs = {};
        if (!o.title || !o.title.trim()) errs.title = 'Vui lòng nhập Tiêu đề.';
        if (o.title && o.title.length > 255) errs.title = 'Tiêu đề tối đa 255 ký tự.';
        var msg = sanitize(o.message || '');
        if (!stripTags(msg)) errs.message = 'Vui lòng nhập Nội dung.';
        if (['low', 'medium', 'high'].indexOf(o.priority) === -1) errs.priority = 'Vui lòng chọn mức độ ưu tiên.';
        if (Object.keys(errs).length) return { ok: false, errors: errs, error: Object.keys(errs).map(function (k) { return errs[k]; }).join(' ') };
        var t = { id: nextId('ticket'), track_id: genCode(), customer_id: u.id, title: o.title.trim(), message: msg, priority: o.priority, status: 'new', closed_at: null, created_at: iso(now()), updated_at: iso(now()) };
        db.tickets.push(t);
        notify(u.id, 'Bạn đã tạo ticket ' + t.track_id + ': ' + t.title, t.id, 'create_ticket');
        save();
        return { ok: true, ticket: decorate(t) };
    }
    function deleteTicket(id) {
        var u = current(), t = ticket(id);
        if (!t || !can.remove(t, u)) return { ok: false, error: 'Bạn không có quyền xóa ticket này.' };
        db.tickets = db.tickets.filter(function (x) { return x.id !== t.id; });
        db.replies = db.replies.filter(function (x) { return x.ticket_id !== t.id; });
        db.ratings = db.ratings.filter(function (x) { return x.ticket_id !== t.id; });
        if (u.id !== t.customer_id) notify(t.customer_id, u.name + ' đã xóa ticket ' + t.track_id + ' của bạn.', null, 'delete_ticket');
        else log('delete_ticket', u.id, null, null);
        save();
        return { ok: true, ticket: t };
    }
    function staffReplied(t) { return t.replies.some(function (r) { return r.user && isStaff(r.user); }); }
    function updateTicket(id, patch) {
        var u = current(), t = ticket(id);
        if (!t || !can.update(t, u)) return { ok: false, error: 'Bạn không có quyền sửa ticket này.' };
        var raw = db.tickets.filter(function (x) { return x.id === t.id; })[0];
        if (patch.status && patch.status !== raw.status) {
            if (!STATUS[patch.status]) return { ok: false, errors: { status: 'Trạng thái không hợp lệ.' }, error: 'Trạng thái không hợp lệ.' };
            if (patch.status === 'new' && staffReplied(t)) {
                var m = 'Ticket đã có phản hồi của nhân viên nên không thể chuyển về “Chờ giải quyết”.';
                return { ok: false, errors: { status: m }, error: m };
            }
            raw.status = patch.status;
            raw.closed_at = patch.status === 'closed' ? iso(now()) : null;
            if (patch.status === 'new' || patch.status === 'in_progress') db.ratings = db.ratings.filter(function (r) { return r.ticket_id !== raw.id; });
            notify(raw.customer_id, u.name + ' đã chuyển ticket ' + raw.track_id + ' của bạn sang trạng thái “' + STATUS[raw.status] + '”.', raw.id, 'update_ticket');
        }
        if (patch.priority && PRIORITY[patch.priority]) raw.priority = patch.priority;
        if (can.updateContent(t, u)) {
            if (typeof patch.title === 'string') {
                if (!patch.title.trim()) return { ok: false, errors: { title: 'Vui lòng nhập Tiêu đề.' }, error: 'Vui lòng nhập Tiêu đề.' };
                raw.title = patch.title.trim();
            }
            if (typeof patch.message === 'string') {
                var s = sanitize(patch.message);
                if (!stripTags(s)) return { ok: false, errors: { message: 'Vui lòng nhập Nội dung.' }, error: 'Vui lòng nhập Nội dung.' };
                raw.message = s;
            }
        }
        raw.updated_at = iso(now());
        log('update_ticket', u.id, raw.id); save();
        return { ok: true, ticket: ticket(raw.id) };
    }
    function addReplyTo(id, message) {
        var u = current(), t = ticket(id);
        if (!t || !can.reply(t, u)) return { ok: false, error: 'Bạn không thể trả lời ticket này.' };
        var m = sanitize(message || '');
        if (!stripTags(m)) return { ok: false, error: 'Vui lòng nhập Nội dung.' };
        var raw = db.tickets.filter(function (x) { return x.id === t.id; })[0];
        db.replies.push({ id: nextId('reply'), ticket_id: raw.id, user_id: u.id, message: m, created_at: iso(now()) });
        if (isStaff(u)) {
            if (raw.status === 'new') raw.status = 'in_progress';
            notify(raw.customer_id, u.name + ' đã phản hồi ticket ' + raw.track_id + ' của bạn.', raw.id, 'reply_ticket');
        } else log('reply_ticket', u.id, raw.id);
        raw.updated_at = iso(now()); save();
        return { ok: true, ticket: ticket(raw.id) };
    }
    function rate(id, stars) {
        var u = current(), t = ticket(id);
        if (!t || !can.rate(t, u)) return { ok: false, error: 'Bạn không thể đánh giá ticket này.' };
        stars = +stars;
        if (!(stars >= 1 && stars <= 5)) return { ok: false, error: 'Vui lòng chọn số sao.' };
        var raw = db.tickets.filter(function (x) { return x.id === t.id; })[0];
        var r = db.ratings.filter(function (x) { return x.ticket_id === raw.id; })[0];
        if (r) { r.stars = stars; r.created_at = iso(now()); }
        else db.ratings.push({ id: nextId('rating'), ticket_id: raw.id, user_id: u.id, stars: stars, created_at: iso(now()) });
        if (raw.status === 'in_progress') raw.status = 'solved';
        raw.updated_at = iso(now());
        notify(u.id, 'Bạn đã đánh giá ticket ' + raw.track_id + '.', raw.id, 'rate_ticket');
        save();
        return { ok: true, ticket: ticket(raw.id) };
    }
    function deleteRating(id) {
        var u = current(), t = ticket(id);
        if (!t || !can.rate(t, u)) return { ok: false, error: 'Bạn không thể xóa đánh giá này.' };
        db.ratings = db.ratings.filter(function (x) { return x.ticket_id !== t.id; });
        save();
        return { ok: true, ticket: ticket(t.id) };
    }

    /* ---------- Thông báo / hoạt động ---------- */
    function notifications(userId) {
        return load().activities.filter(function (a) { return a.notify_user_id === +userId && a.message; })
            .sort(function (a, b) { return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : b.id - a.id; }).slice(0, 10);
    }
    function unreadCount(userId) { return load().activities.filter(function (a) { return a.notify_user_id === +userId && a.message && !a.is_read; }).length; }
    function markAllRead(userId) { load().activities.forEach(function (a) { if (a.notify_user_id === +userId) a.is_read = true; }); save(); }
    function activities(q) {
        var list = load().activities.slice().sort(function (a, b) { return a.created_at < b.created_at ? 1 : a.created_at > b.created_at ? -1 : b.id - a.id; });
        if (q) {
            var n = noAccent(q);
            list = list.filter(function (a) { var u = user(a.user_id); return noAccent((u ? u.name : '') + ' ' + ACTIVITIES[a.action] + ' ' + (a.message || '')).indexOf(n) !== -1; });
        }
        return list.map(function (a) { return Object.assign({}, a, { user: user(a.user_id) }); });
    }
    function deleteActivity(id) { db.activities = load().activities.filter(function (a) { return a.id !== +id; }); save(); }

    /* ---------- Người dùng (admin) ---------- */
    function users(q) {
        var list = load().users.slice();
        if (q) {
            var n = noAccent(q);
            list = list.filter(function (u) { return noAccent(u.id + ' ' + u.name + ' ' + u.email + ' ' + USER_STATUS[u.is_blocked] + ' ' + ROLES[u.role]).indexOf(n) !== -1; });
        }
        return list.sort(function (a, b) { return a.id - b.id; });
    }
    function updateUser(id, patch) {
        var me = current(), u = user(id);
        if (!me || me.role !== 'admin' || !u) return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
        if (me.id === u.id && (('role' in patch && patch.role !== u.role) || ('is_blocked' in patch && +patch.is_blocked !== +u.is_blocked))) {
            return { ok: false, error: 'Bạn không thể thay đổi vai trò hoặc trạng thái của chính mình.' };
        }
        if ('name' in patch) { if (!patch.name || !patch.name.trim()) return { ok: false, errors: { name: 'Vui lòng nhập tên.' }, error: 'Vui lòng nhập tên.' }; u.name = patch.name.trim(); }
        if ('email' in patch) {
            if (!/^\S+@\S+\.\S+$/.test(patch.email || '')) return { ok: false, errors: { email: 'Email không hợp lệ.' }, error: 'Email không hợp lệ.' };
            if (load().users.some(function (x) { return x.id !== u.id && x.email.toLowerCase() === patch.email.toLowerCase(); })) return { ok: false, errors: { email: 'Email này đã được sử dụng.' }, error: 'Email này đã được sử dụng.' };
            u.email = patch.email.trim();
        }
        if ('role' in patch && ROLES[patch.role]) u.role = patch.role;
        if ('is_blocked' in patch) {
            var was = +u.is_blocked; u.is_blocked = +patch.is_blocked ? 1 : 0;
            if (u.is_blocked && !was) log('block_user', me.id, null, null);
            if (!u.is_blocked && was) { log('unblock_user', me.id, null, null); u.blocked_reason = null; }
        }
        if ('blocked_reason' in patch && u.is_blocked) u.blocked_reason = patch.blocked_reason || null;
        save();
        return { ok: true, user: u };
    }
    function deleteUser(id) {
        var me = current(), u = user(id);
        if (!me || me.role !== 'admin' || !u) return { ok: false, error: 'Bạn không có quyền thực hiện thao tác này.' };
        if (me.id === u.id) return { ok: false, error: 'Bạn không thể xóa chính mình.' };
        db.users = db.users.filter(function (x) { return x.id !== u.id; });
        log('delete_user', me.id, null, null); save();
        return { ok: true, user: u };
    }
    function updateAccount(name) {
        var u = current(); if (!u) return { ok: false, error: 'Bạn chưa đăng nhập.' };
        if (!name || !name.trim()) return { ok: false, errors: { name: 'Vui lòng nhập tên.' }, error: 'Vui lòng nhập tên.' };
        u.name = name.trim(); log('update_account', u.id); save(); return { ok: true, user: u };
    }
    function changePassword(oldPw, newPw, confirmPw) {
        var u = current(); if (!u) return { ok: false, error: 'Bạn chưa đăng nhập.' };
        var errs = {};
        if (u.password !== oldPw) errs.current_password = 'Mật khẩu cũ không đúng.';
        if (!newPw || newPw.length < 6) errs.password = 'Mật khẩu mới phải có ít nhất 6 ký tự.';
        else if (newPw !== confirmPw) errs.password = 'Mật khẩu nhập lại không khớp.';
        else if (newPw === oldPw) errs.password = 'Mật khẩu mới phải khác mật khẩu cũ.';
        if (Object.keys(errs).length) return { ok: false, errors: errs, error: Object.keys(errs).map(function (k) { return errs[k]; }).join(' ') };
        u.password = newPw; log('change_password', u.id); save(); return { ok: true };
    }

    /* ---------- Thống kê (khớp StatsController của website) ---------- */
    function stats(month, year) {
        var d = load();
        var start = new Date(year, month - 1, 1), end = new Date(year, month, 0, 23, 59, 59);
        var inM = function (s) { var x = parse(s); return x >= start && x <= end; };
        var days = []; for (var i = 1; i <= end.getDate(); i++) days.push(i);
        var tickets = d.tickets.filter(function (t) { return inM(t.created_at); });
        var statuses = ['new', 'in_progress', 'solved', 'closed'], prios = ['low', 'medium', 'high'];
        var statusCounts = {}, priorityCounts = {}, dailyStatus = {};
        statuses.forEach(function (s) { statusCounts[s] = tickets.filter(function (t) { return t.status === s; }).length; dailyStatus[s] = days.map(function (dd) { return tickets.filter(function (t) { return parse(t.created_at).getDate() === dd && t.status === s; }).length; }); });
        prios.forEach(function (p) { priorityCounts[p] = tickets.filter(function (t) { return t.priority === p; }).length; });
        var created = days.map(function (dd) { return tickets.filter(function (t) { return parse(t.created_at).getDate() === dd; }).length; });
        var total = tickets.length, resolved = statusCounts.solved + statusCounts.closed;
        var rate = total ? resolved / total * 100 : 0;
        var ratings = d.ratings.filter(function (r) { return inM(r.created_at); });
        var ratingCounts = [1, 2, 3, 4, 5].map(function (s) { return ratings.filter(function (r) { return r.stars === s; }).length; });
        var avg = ratings.length ? ratings.reduce(function (a, r) { return a + r.stars; }, 0) / ratings.length : 0;
        var positive = ratings.length ? ratings.filter(function (r) { return r.stars >= 4; }).length / ratings.length * 100 : 0;
        var replies = d.replies.filter(function (r) { return inM(r.created_at); });
        var dailyReplies = days.map(function (dd) { return replies.filter(function (r) { return parse(r.created_at).getDate() === dd; }).length; });
        var closed = tickets.filter(function (t) { return t.closed_at; });
        var avgHours = closed.length ? closed.reduce(function (a, t) { return a + (parse(t.closed_at) - parse(t.created_at)) / 36e5; }, 0) / closed.length : 0;
        var users = d.users;
        var out = {
            month: month, year: year, labels: days.map(function (dd) { return pad(dd) + '/' + pad(month); }),
            created: created, dailyStatus: dailyStatus, statusCounts: statusCounts, priorityCounts: priorityCounts,
            totalMonthlyTickets: total, resolvedCount: resolved, resolutionRate: rate,
            totalUsers: users.length, customerCount: users.filter(function (u) { return u.role === 'customer'; }).length,
            staffCount: users.filter(function (u) { return u.role === 'staff'; }).length, adminCount: users.filter(function (u) { return u.role === 'admin'; }).length,
            blockedUsers: users.filter(function (u) { return u.is_blocked; }).length,
            ratingCounts: ratingCounts, avgRating: avg, totalRatings: ratings.length, positiveRate: positive,
            dailyReplies: dailyReplies, totalReplies: replies.length,
            totalActivities: d.activities.filter(function (a) { return inM(a.created_at); }).length,
            avgResolutionHours: avgHours, totalTickets: d.tickets.length
        };
        out.textReports = {
            status: resolved > 0 ? 'Có ' + resolved + ' Ticket đã giải quyết và đóng.' : 'Chưa có Ticket nào được giải quyết và đóng.',
            resolution: total > 0 ? 'Tỷ lệ giải quyết Ticket trong tháng đạt ' + rate.toFixed(1) + '%.' : 'Tháng này chưa phát sinh Ticket.',
            rating: ratings.length ? 'Điểm đánh giá trung bình là ' + avg.toFixed(2) + '/5. Có ' + positive.toFixed(1) + '% đánh giá từ 4 sao trở lên.' : 'Chưa có đánh giá trong tháng.',
            priority: priorityCounts.high > 0 ? 'Có ' + priorityCounts.high + ' Ticket ưu tiên cao cần được quan tâm.' : 'Không có Ticket ưu tiên cao trong tháng.'
        };
        return out;
    }
    function csv(month, year) {
        var s = stats(month, year), rows = [['Chỉ số', 'Giá trị'],
            ['Tháng', month + '/' + year], ['Tổng Ticket (toàn hệ thống)', s.totalTickets], ['Ticket trong tháng', s.totalMonthlyTickets],
            ['Tỷ lệ giải quyết (%)', s.resolutionRate.toFixed(1)], ['Đánh giá trung bình', s.avgRating.toFixed(2)], ['Tổng User', s.totalUsers], ['Tổng phản hồi trong tháng', s.totalReplies]];
        Object.keys(s.statusCounts).forEach(function (k) { rows.push(['Ticket ' + STATUS[k], s.statusCounts[k]]); });
        Object.keys(s.priorityCounts).forEach(function (k) { rows.push(['Ưu tiên ' + PRIORITY[k], s.priorityCounts[k]]); });
        return '\uFEFF' + rows.map(function (r) { return r.map(function (c) { return '"' + String(c).replace(/"/g, '""') + '"'; }).join(','); }).join('\r\n');
    }

    GD.store = {
        labels: { STATUS: STATUS, PRIORITY: PRIORITY, ROLES: ROLES, USER_STATUS: USER_STATUS, ACTIVITIES: ACTIVITIES },
        now: now, reset: reset, resetDemo: reset, load: load,
        login: login, loginAs: loginAs, logout: logout, register: register, current: current, demoUserId: DEMO,
        users: users, user: user, updateUser: updateUser, deleteUser: deleteUser, updateAccount: updateAccount, changePassword: changePassword,
        ticket: ticket, tickets: ticketsFor, publicClosed: publicClosed, createTicket: createTicket, deleteTicket: deleteTicket,
        updateTicket: updateTicket, addReply: addReplyTo, rate: rate, deleteRating: deleteRating, staffReplied: staffReplied,
        notifications: notifications, unreadCount: unreadCount, markAllRead: markAllRead, activities: activities, deleteActivity: deleteActivity,
        can: can, isStaff: isStaff, stats: stats, csv: csv, sanitize: sanitize, stripTags: stripTags, noAccent: noAccent,
        fmtDate: fmtDate, fmtDateTime: fmtDateTime, iso: iso
    };
    load();
})();
