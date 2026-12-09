(function () {
    var ui = GD.ui, S = ui.S, h = ui.h, ico = ui.ico;
    var m = ui.mountAuth();
    if (!m) return;
    var timer = null;
    function view(errs, emailErr, email) {
        m.flash.innerHTML = errs ? ui.alert('error', errs) : '';
        m.view.innerHTML = '<h1 class="auth-title">Đăng nhập</h1><p class="auth-sub">Chào mừng bạn quay lại Guidance.</p>' +
            '<form id="f" class="auth-form" novalidate>' +
            '<div class="field' + (emailErr ? ' has-error' : '') + '"><label for="email" class="field-label">Email</label><input id="email" type="email" class="input' + (emailErr ? ' is-error' : '') + '" placeholder="ban@email.com" value="' + h(email || '') + '" autocomplete="username"></div>' +
            '<div class="field"><label for="password" class="field-label">Mật khẩu</label><div class="input-group"><input id="password" type="password" class="input" placeholder="Nhập mật khẩu" autocomplete="current-password">' +
            '<button type="button" class="input-eye" id="eye" aria-label="Hiện/ẩn mật khẩu">' + ico('eye', 18) + '</button></div></div>' +
            '<button class="btn btn-lg btn-block" type="submit">Đăng nhập</button></form>' +
            '<div class="auth-foot">Chưa có tài khoản? <a href="register.html" class="auth-link">Đăng ký</a></div>' +
            '<div class="auth-demo"><p>Tài khoản mẫu (mật khẩu 123456)</p><div class="auth-demo-btns">' +
            '<button type="button" class="btn btn-secondary btn-sm" data-fill="minhanh@example.com">Khách hàng</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-fill="quocbao@example.com">Nhân viên</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-fill="thuha@example.com">Quản trị viên</button>' +
            '<button type="button" class="btn btn-secondary btn-sm" data-fill="giahuy@example.com">Tài khoản bị khóa</button></div></div>';
        var f = document.getElementById('f'), pw = document.getElementById('password'), em = document.getElementById('email');
        document.getElementById('eye').addEventListener('click', function () {
            var show = pw.type === 'password'; pw.type = show ? 'text' : 'password';
            this.innerHTML = ico(show ? 'eye-off' : 'eye', 18);
        });
        Array.prototype.forEach.call(m.view.querySelectorAll('[data-fill]'), function (b) {
            b.addEventListener('click', function () { em.value = b.dataset.fill; pw.value = '123456'; });
        });
        f.addEventListener('submit', function (e) {
            e.preventDefault();
            var r = S.login(em.value.trim(), pw.value);
            if (r.ok) { location.href = ui.startPage(r.user.role); return; }
            if (r.throttle) return countdown(r.throttle, em.value);
            view([r.error], !/Tài khoản/.test(r.error), em.value);
        });
    }
    function countdown(sec, email) {
        clearInterval(timer);
        var tick = function () {
            if (sec <= 0) { clearInterval(timer); view(null, false, email); return; }
            m.flash.innerHTML = ui.alert('error', 'Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau ' + sec + ' giây.');
            sec--;
        };
        tick(); timer = setInterval(tick, 1000);
    }
    var d = ui.demo;
    if (d === 'error') view(['Email hoặc mật khẩu không đúng.'], true, 'minhanh@example.com');
    else if (d === 'blocked') view(['Tài khoản của bạn đã bị khóa. Lý do: Vi phạm quy định sử dụng.'], false, 'giahuy@example.com');
    else if (d === 'throttle') view(['Bạn đã đăng nhập sai quá nhiều lần. Vui lòng thử lại sau 45 giây.'], false, 'minhanh@example.com');
    else view(null, false, '');
})();
