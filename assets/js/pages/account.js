(function () {
    var ui = GD.ui, S = ui.S, h = ui.h;
    var m = ui.mount({ auth: true, active: 'account' });
    if (!m) return;
    var u = m.user;
    function field(id, label, type, extra, err) {
        return '<div class="field' + (err ? ' has-error' : '') + '"><label for="' + id + '" class="field-label">' + label + '</label><input id="' + id + '" type="' + type + '" class="input' + (err ? ' is-error' : '') + '" ' + (extra || '') + '>' + (err ? '<p class="field-error">' + h(err) + '</p>' : '') + '</div>';
    }
    function draw(e1, e2) {
        e1 = e1 || {}; e2 = e2 || {};
        m.view.innerHTML = '<div class="page-head"><h1 class="page-title">Tài khoản</h1></div><div class="two-col">' +
            '<section class="panel"><h2 class="title-sm mb-5">Thông tin</h2><form id="f1" class="form-stack" novalidate>' +
            '<div class="field"><label class="field-label">Email</label><input class="input" value="' + h(u.email) + '" readonly></div>' +
            field('name', 'Tên tài khoản', 'text', 'value="' + h(S.current().name) + '"', e1.name) +
            '<div class="btn-row"><button class="btn" type="submit">Xác nhận</button></div></form></section>' +
            '<section class="panel"><h2 class="title-sm mb-5">Mật khẩu</h2><form id="f2" class="form-stack" novalidate>' +
            field('current_password', 'Nhập mật khẩu cũ', 'password', '', e2.current_password) +
            field('password', 'Nhập mật khẩu mới', 'password', '', e2.password).replace('</div>', '<p class="field-help">Tối thiểu 6 ký tự.</p></div>') +
            field('password_confirmation', 'Nhập lại mật khẩu mới', 'password', '') +
            '<div class="btn-row"><button class="btn" type="submit">Xác nhận</button></div></form></section></div>';
        document.getElementById('f1').addEventListener('submit', function (e) {
            e.preventDefault();
            var r = S.updateAccount(document.getElementById('name').value);
            if (r.ok) { ui.flash('Đã cập nhật tài khoản.'); location.reload(); } else draw(r.errors, null);
        });
        document.getElementById('f2').addEventListener('submit', function (e) {
            e.preventDefault();
            var r = S.changePassword(document.getElementById('current_password').value, document.getElementById('password').value, document.getElementById('password_confirmation').value);
            if (r.ok) { ui.flash('Đã đổi mật khẩu.'); location.reload(); } else { draw(null, r.errors); ui.toast(r.error, 'error'); }
        });
    }
    draw();
})();
