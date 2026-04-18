## 📖 Giới Thiệu
**HCMUT Cinema Manager** là ứng dụng web quản lý lịch chiếu phim và tiện ích rạp chiếu, được xây dựng trên nền tảng **Node.js** và **MySQL**. Hệ thống tập trung vào việc xử lý các ràng buộc nghiệp vụ phức tạp thông qua **Stored Procedures** dưới Database và giao diện người dùng thân thiện, hiện đại.

## 🚀 Tính Năng Chính

### 1. Phân hệ Quản Lý (Admin)
* **Xem danh sách suất chiếu:** Hiển thị chi tiết tên phim, rạp, phòng, thời gian, định dạng (2D/3D/IMAX) và ngôn ngữ.
* **Thêm suất chiếu thông minh (Smart Logic):**
    * Tự động kiểm tra độ phù hợp của Phim và Phòng (Ví dụ: Phim IMAX bắt buộc phải chọn phòng IMAX).
    * Tự động lọc ngôn nq22033gữ hỗ trợ của phim.
    * **Kiểm tra trùng lịch:** Ngăn chặn việc xếp lịch chồng chéo trong cùng một phòng.
* **Xóa suất chiếu:** Xóa dữ liệu an toàn với xác nhận Popup.

### 2. Phân hệ Tiện Ích Sinh Viên
* **Tra cứu điểm tích lũy:**
    * Tính toán điểm dựa trên tổng chi tiêu vé.
    * Hệ số điểm thưởng cho khách VIP.
* **Kiểm tra trạng thái ghế (Real-time):**
    * Check trạng thái ghế: **Trống** / **Đã Đặt** / **Bảo Trì**.
    * **Validation:** Báo lỗi ngay lập tức nếu nhập tọa độ ghế không tồn tại trong phòng (Ví dụ: Hàng Z, Cột 99).

### 3. Trải nghiệm người dùng (UX)
* **Giao diện HCMUT Theme:** Màu xanh Bách Khoa đặc trưng.
* **SPA-like Transition:** Chuyển trang mượt mà (Slide effect) không cần load lại trang.
* **Responsive:** Hiển thị tốt trên máy tính và thiết bị di động.

---

## 🛠 Công Nghệ Sử Dụng

| Thành Phần | Công Nghệ |
| :--- | :--- |
| **Backend** | Node.js, Express.js |
| **Frontend** | EJS (View Engine), Bootstrap 5, SweetAlert2 |
| **Database** | MySQL (Stored Procedures, Functions, Triggers) |
| **Tools** | MySQL Workbench, VS Code |

---

## ⚙️ Hướng Dẫn Cài Đặt & Chạy

### Bước 1: Chuẩn bị môi trường
Đảm bảo máy tính đã cài đặt:
- [Node.js](https://nodejs.org/) (Phiên bản 14 trở lên)
- [MySQL Server](https://dev.mysql.com/downloads/mysql/) (Khuyến nghị 8.0)
- Mò vào server.js tìm đoạn cấu hình sau và sửa lại password cho đúng với MySQL của người chạy chương trình này

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'YOUR_PASSWORD', // <--- Nhập mật khẩu MySQL của bạn vào đây
    database: 'CGV_Booking',
    multipleStatements: true
});


### Bước 2: Cài đặt Database
1. Mở **MySQL Workbench**.
2. Mở file script SQL `database_httt.sql` (hoặc copy từ source code Final V8.0).
3. Chạy toàn bộ script để tạo Database `CGV_Booking`, các bảng và Stored Procedures.

### Bước 3: Cài đặt Project
Mở Terminal tại thư mục gốc của dự án và chạy lệnh:

npm install (để cài node modules)
node server.js

## 📂 Cấu Trúc Dự Án

```
HCMUT-Cinema/
├── public/
│   └── images/         # Logo trường, hình ảnh tài nguyên
├── views/              # Giao diện (Frontend)
│   ├── index.ejs       # Trang chủ (Quản lý)
│   ├── tienich.ejs     # Trang tiện ích (Check điểm/ghế)
│   └── add.ejs         # Form thêm suất chiếu
├── server.js           # Backend Server & API Controller
├── database.sql        # Script khởi tạo CSDL
├── package.json        # Khai báo dependency
└── README.md           # Tài liệu hướng dẫn
└── database_httt.sql   # Full source MySQL
```


