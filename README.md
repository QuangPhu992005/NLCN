# Hướng nghiệp — hệ thống tư vấn ngành học

Ứng dụng web dành cho học sinh THPT. Hồ sơ học tập và sở thích được dùng để xếp hạng ngành tham khảo; kết quả không dự đoán trúng tuyển.

## Công nghệ

- Frontend: Vue 3, Vue Router, Axios, Chart.js
- Backend: Node.js, Express, PostgreSQL
- Thuật toán: Python 3, Content-Based Filtering, cosine similarity và điểm có trọng số

## Khởi tạo cơ sở dữ liệu

1. Tạo database PostgreSQL tên `major_recommendation_db`.
2. Chạy `database/schema.sql` bằng psql hoặc pgAdmin để tạo bảng nền.
3. Chạy `database/ctu_all_2026.sql` để thêm toàn bộ 127 mã chương trình đại học chính quy năm 2026 của Đại học Cần Thơ (đại trà, chất lượng cao, tiên tiến), kèm chỉ tiêu, tổ hợp và điểm chuẩn. Migration có thể chạy lại an toàn.
4. Chạy `database/admin_migration.sql` để thêm trạng thái tài khoản hoạt động. Migration này an toàn khi chạy lại.
5. Tạo `backend/.env` dựa trên các biến sau:

```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=major_recommendation_db
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=1d
PYTHON_EXECUTABLE=python
```

Nếu Windows không nhận lệnh `python`, đặt `PYTHON_EXECUTABLE` thành đường dẫn đầy đủ tới Python 3.

## Quản trị viên

1. Tạo tài khoản thông thường trên trang đăng ký.
2. Mở `database/promote_admin_template.sql`, thay email mẫu bằng email tài khoản cần cấp quyền admin và chạy câu lệnh trong pgAdmin. Ứng dụng không có chức năng tự đăng ký quyền admin.
3. Đăng nhập lại. Tài khoản admin sẽ thấy mục **Quản trị**, gồm thống kê cơ bản; thêm/sửa chương trình và nhóm ngành; ẩn/hiện ngành; cập nhật tổ hợp, nguồn và điểm chuẩn; khóa/mở tài khoản học sinh. Mật khẩu, điểm và hồ sơ cá nhân không hiển thị trong màn hình quản trị.
## Chạy ứng dụng

Mở hai terminal tại thư mục backend và frontend tương ứng:

```bash
cd backend
npm install
npm run dev
```

```bash
cd frontend/major-recommendation-frontend
npm install
npm run dev
```

Frontend mặc định gọi API tại `http://localhost:5000/api`. Có thể đổi bằng `VITE_API_URL`.

## Luồng sử dụng

1. Tạo tài khoản học sinh và đăng nhập.
2. Cập nhật hồ sơ, nhập điểm các môn theo năm học.
3. Chọn nhóm sở thích và thế mạnh.
4. Xem danh sách ngành được xếp hạng, điểm học tập/sở thích và mức tương thích.
5. Mở thư viện ngành để đọc đặc trưng, môn học liên quan và dữ liệu tuyển sinh nếu đã được bổ sung.

## Dữ liệu tuyển sinh

Danh mục Đại học Cần Thơ được lưu tách khỏi nhóm ngành tổng quát để giữ mã chương trình, loại chương trình, cơ sở học, chỉ tiêu, tổ hợp theo phương thức và điểm trúng tuyển theo năm. Dữ liệu tuyển sinh lấy từ trang thông tin chính thức của ĐHCT và thông báo điểm chuẩn 2026; mỗi bản ghi có URL nguồn. Trọng số môn học trong bộ gợi ý là quy tắc tham khảo của đề tài, không phải dữ liệu chính thức của trường.
