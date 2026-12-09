# Guidance - bản mock giao diện (HTML/CSS/JS tĩnh)

Bản mock chạy hoàn toàn trên trình duyệt, không cần backend. Dữ liệu giả lưu trong `localStorage`
(khóa `guidance_mock_v1`). Dùng `assets/css/app.css` **giống hệt** file `public/css/app.css` của website
Laravel (gói `helpdesk_ui.zip`), nên giao diện hai bên khớp nhau.

## Chạy thử
```bash
cd helpdesk_mock
python -m http.server 8000      # rồi mở http://localhost:8000/index.html
```
Hoặc dùng Live Server của VS Code. Đăng lên GitHub Pages / Netlify Drop bằng cách tải nguyên thư mục này lên.
(Cần Internet để tải phông Google Fonts: Alfa Slab One, Be Vietnam Pro, JetBrains Mono.)

## Tài khoản mẫu (mật khẩu chung `123456`)
| Vai trò | Email |
|---|---|
| Khách hàng | minhanh@example.com |
| Nhân viên | quocbao@example.com |
| Quản trị viên | thuha@example.com |
| Tài khoản bị khóa | giahuy@example.com |
Nút **Demo** (góc dưới bên phải) chuyển nhanh giữa ba vai trò. Thêm `?nodemo=1` để ẩn nút này.
Đặt lại dữ liệu: gõ `GD.store.resetDemo()` trong Console rồi tải lại trang.

## Tham số URL (dùng khi nhập trang vào Figma bằng URL)
- `?as=guest|customer|staff|admin` tự đăng nhập bằng người dùng mẫu của vai trò đó trước khi vẽ trang.
- `?demo=<trạng thái>` mở sẵn một trạng thái giao diện:

| Trang | Giá trị `demo` |
|---|---|
| mọi trang đã đăng nhập | `bell-open` (menu chuông mở), `user-menu` |
| login.html | `error`, `blocked`, `throttle` |
| register.html | `error` |
| tickets.html | `highlight`, `modal-delete`, `empty` |
| ticket-create.html | `filled`, `errors`, `sending` |
| ticket.html (`?t=progress|solved|new|closed` hoặc `?id=<mã>`) | `composer-focus`, `reply-sent`, `modal-rating-delete`, `modal-delete` |
| ticket-edit.html | `status-error` (staff chọn "Chờ giải quyết" khi đã có phản hồi) |
| staff-tickets.html | `highlight`, `status-menu` |
| stats.html | `loading`; đổi tháng bằng `?month=10&year=2026` |
| users.html | `role-menu`, `status-menu`, `blocked-row`, `modal-delete` |
| user-edit.html (`?u=<id>`) | `block` |

Bốn ticket cố định của Nguyễn Minh Anh: `?t=progress` (KQH-482-TZM, đang giải quyết), `?t=solved` (PLD-317-WXC),
`?t=new` (MNB-905-HGT), `?t=closed` (RTY-640-UIO).

## Cấu trúc
```
index.html login.html register.html          guest + xác thực
dashboard.html tickets.html ticket-create.html ticket.html ticket-edit.html account.html
staff-tickets.html stats.html users.html user-edit.html activities.html
style-guide.html                              tổng hợp thành phần (cũng dùng để nhập vào Figma)
assets/css/app.css   (dùng chung với website)  assets/css/mock.css (chỉ cho mock: nút Demo)
assets/js/icons.js store.js ui.js charts.js    icon SVG, dữ liệu + luật nghiệp vụ, khung trang, biểu đồ SVG
assets/js/pages/*.js                          mã từng trang
```

## Khác với website thật (chủ ý)
- Không có bộ lọc, không có sắp xếp cột, không có trang kết quả tìm kiếm riêng (ô tìm kiếm lọc ngay khi gõ).
- Có nút Demo, tham số `?as=`, `?demo=`. Biểu đồ vẽ bằng SVG (website dùng Chart.js với cùng bảng màu).
- Có thanh tiến độ trạng thái (stepper), toast và hộp xác nhận (modal) thay cho `confirm()` của trình duyệt.
- Ngày "hôm nay" của mock được neo ở 28/11/2026 để thống kê tháng 11/2026 luôn có dữ liệu.
