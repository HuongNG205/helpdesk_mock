(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mountAuth();
    if (!m) return;
    function view(errs, f) {
        f = f || {};
        var emailErr = errs && /Email/.test(errs.join(' '));
        m.flash.innerHTML = errs ? ui.alert('error', errs) : '';
        m.view.innerHTML = '<h1 class="auth-title">Đăng ký</h1><p class="auth-sub">Tạo tài khoản để gửi và theo dõi ticket.</p>' +
            '<form id="f" class="auth-form" novalidate>' +
            '<div class="field"><label for="name" class="field-label">Tên người dùng</label><input id="name" class="input" placeholder="Nguyễn Văn A" value="' + h(f.name || '') + '"></div>' +
            '<div class="field' + (emailErr ? ' has-error' : '') + '"><label for="email" class="field-label">Email</label><input id="email" type="email" class="input' + (emailErr ? ' is-error' : '') + '" placeholder="ban@email.com" value="' + h(f.email || '') + '"></div>' +
            '<div class="field"><label for="password" class="field-label">Mật khẩu</label><div class="input-group"><input id="password" type="password" class="input" placeholder="Nhập mật khẩu">' +
            '<button type="button" class="input-eye" id="eye" aria-label="Hiện/ẩn mật khẩu">' + ico('eye', 18) + '</button></div><p class="field-help">Tối thiểu 6 ký tự.</p></div>' +
            '<button class="btn btn-lg btn-block" type="submit">Đăng ký</button></form>' +
            '<div class="auth-foot">Đã có tài khoản? <a href="login.html" class="auth-link">Đăng nhập</a></div>';
        var pw = document.getElementById('password');
        document.getElementById('eye').addEventListener('click', function () { var s = pw.type === 'password'; pw.type = s ? 'text' : 'password'; this.innerHTML = ico(s ? 'eye-off' : 'eye', 18); });
        document.getElementById('f').addEventListener('submit', function (e) {
            e.preventDefault();
            var v = { name: document.getElementById('name').value, email: document.getElementById('email').value, password: pw.value };
            var r = S.register(v.name, v.email, v.password);
            if (r.ok) { ui.flash('Đăng ký thành công. Chào mừng bạn!'); location.href = 'dashboard.html'; } else view([r.error], v);
        });
    }
    if (ui.demo === 'error') view(['Email này đã được sử dụng.'], { name: 'Nguyễn Văn A', email: 'minhanh@example.com' });
    else view(null);
})();
