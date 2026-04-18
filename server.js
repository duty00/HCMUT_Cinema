const express = require('express');
const mysql = require('mysql2');
const bodyParser = require('body-parser');
const app = express();
const port = 3000;

app.set('view engine', 'ejs');
app.use(express.static('public'));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'HuyPT2005@',
    database: 'CGV_Booking',
    multipleStatements: true
});

db.connect((err) => {
    if (err) console.error('❌ Lỗi kết nối MySQL:', err.message);
    else console.log('✅ Đã kết nối MySQL thành công!');
});

// ROUTE: Trang chủ
app.get('/', (req, res) => {
    let sql = "CALL sp_LayDanhSachSuatChieu('')";
    db.query(sql, (err, results) => {
        if (err) res.send("Lỗi Database: " + err.message);
        else res.render('index', { dsSuatChieu: results[0] });
    });
});

// ROUTE: Trang tiện ích
app.get('/tienich', (req, res) => {
    res.render('tienich');
});

// ROUTE: Trang thêm mới
app.get('/them', (req, res) => {
    let sqlPhim = "CALL sp_LayDanhSachPhim()";
    let sqlPhong = "CALL sp_LayDanhSachPhong()";
    db.query(sqlPhim, (err, resPhim) => {
        db.query(sqlPhong, (err, resPhong) => {
            res.render('add', { dsPhim: resPhim[0], dsPhong: resPhong[0] });
        });
    });
});

// --- API TRA CỨU ĐIỂM (CÓ LOG) ---
app.post('/api/diem', (req, res) => {
    const { idKhach } = req.body;
    console.log('\x1b[33m%s\x1b[0m', `[MYSQL LOG] 🔍 Đang tra cứu điểm cho Khách ID: ${idKhach}`);
    console.log(`   👉 Executing: CALL sp_LayThongTinKhachHang(${idKhach})`);

    const sql = "CALL sp_LayThongTinKhachHang(?)";
    db.query(sql, [idKhach], (err, results) => {
        if (err) {
            console.log('\x1b[31m%s\x1b[0m', `   ❌ LỖI SERVER: ${err.message}`);
            res.json({ success: false, msg: "Lỗi Server: " + err.message });
        } else {
            // Kiểm tra xem có dữ liệu trả về không TRƯỚC khi log
            if (results[0] && results[0].length > 0) {
                console.log('\x1b[32m%s\x1b[0m', `   ✅ KẾT QUẢ: Tìm thấy khách hàng!`); // <--- Log đúng chỗ
                const kh = results[0][0];
                res.json({ success: true, data: { ten: kh.HoTen, loai: kh.LoaiKhachHang, chiTieu: kh.TongChiTieu, diem: kh.DiemTichLuy } });
            } else {
                console.log('\x1b[31m%s\x1b[0m', `   ❌ KẾT QUẢ: Không tìm thấy ID ${idKhach}`); // <--- Log báo không thấy
                res.json({ success: false, msg: "❌ Không tìm thấy khách hàng!" });
            }
        }
    });
});

// --- API CHECK GHẾ (CÓ LOG) ---
app.post('/api/ghe', (req, res) => {
    const { idSuat, idPhong, hang, cot } = req.body;
    console.log('\x1b[35m%s\x1b[0m', `[MYSQL LOG] 💺 Check ghế: Suất ${idSuat} | Phòng ${idPhong} | Ghế ${hang}${cot}`);
    console.log(`   👉 Executing: CALL SP_KiemTraTrangThaiGhe(...)`);

    const sql = "CALL SP_KiemTraTrangThaiGhe(?, ?, ?, ?)";
    db.query(sql, [idSuat, idPhong, hang, cot], (err, results) => {
        if (err) {
            console.log('\x1b[31m%s\x1b[0m', `   ❌ LỖI DB: ${err.message}`);
            res.json({ success: false, msg: err.message });
        } else {
            const trangThai = results[0] && results[0].length > 0 ? results[0][0].TrangThai : "Trong";
            console.log('\x1b[36m%s\x1b[0m', `   ➡ Trạng thái: ${trangThai}`);
            res.json({ success: true, trangThai: trangThai });
        }
    });
});

// --- ROUTE LƯU (CÓ LOG) ---
app.post('/luu', (req, res) => {
    const { idPhim, idPhong, thoiGian, dinhDang, ngonNgu } = req.body;
    const sqlTime = thoiGian.replace('T', ' ') + ':00';
    
    console.log('\x1b[36m%s\x1b[0m', `[ADMIN ACTION] ➕ Yêu cầu THÊM suất chiếu mới`);
    console.log(`   🎬 Phim ID: ${idPhim} | Phòng ID: ${idPhong} | ⏰: ${sqlTime}`);

    const sql = "CALL sp_ThemSuatChieu(?, ?, ?, ?, ?)";
    db.query(sql, [idPhim, idPhong, sqlTime, dinhDang, ngonNgu], (err, result) => {
        if (err) {
            console.log('\x1b[31m%s\x1b[0m', `   ❌ LỖI THÊM: ${err.message}`);
            let sqlPhim = "CALL sp_LayDanhSachPhim()";
            let sqlPhong = "CALL sp_LayDanhSachPhong()";
            db.query(sqlPhim, (e1, resPhim) => {
                db.query(sqlPhong, (e2, resPhong) => {
                    res.render('add', { dsPhim: resPhim[0], dsPhong: resPhong[0], error: "LỖI: " + err.message });
                });
            });
        } else {
            console.log('\x1b[32m%s\x1b[0m', `   ✅ THÀNH CÔNG: Đã thêm vào Database!`);
            res.redirect('/');
        }
    });
});

// --- ROUTE XÓA (CÓ LOG) ---
// --- ROUTE XÓA (CÓ TRẢ VỀ THÔNG BÁO LỖI) ---
app.get('/xoa/:id', (req, res) => {
    const id = req.params.id;
    console.log('\x1b[31m%s\x1b[0m', `[ADMIN ACTION] 🗑️ Yêu cầu XÓA suất chiếu ID: ${id}`);
    
    const sql = "CALL sp_XoaSuatChieu(?)";
    db.query(sql, [id], (err, result) => {
        if (err) {
            console.log(`   ❌ Lỗi khi xóa: ${err.message}`);
            // NẾU LỖI: Quay về trang chủ kèm cờ báo lỗi "?status=error"
            res.redirect('/?status=error&msg=Suất chiếu này đã có người đặt vé, không thể xóa!');
        } else {
            console.log('\x1b[33m%s\x1b[0m', `   ⚠️ Đã xóa vĩnh viễn!`);
            // NẾU THÀNH CÔNG: Quay về trang chủ kèm cờ thành công "?status=success"
            res.redirect('/?status=success');
        }
    });
});

app.listen(port, () => {
    console.log(`🚀 Web đang chạy tại: http://localhost:${port}`);
});