# Đưa ứng dụng lên mạng để demo

Cấu hình này chạy Vue, Express và bộ tính điểm Python trong cùng một Render Web Service. PostgreSQL đặt riêng trên Supabase; kết nối qua `DATABASE_URL`.

## 1. Chuẩn bị mã nguồn

1. Tạo một repository **private** trên GitHub.
2. Đưa thư mục dự án vào repository đó và kiểm tra `.env` không nằm trong danh sách file được đẩy lên.
3. Giữ `Dockerfile`, `render.yaml` và `.dockerignore` ở thư mục gốc.

## 2. Tạo PostgreSQL

1. Tạo project Supabase Free và lấy **Session pooler connection string** trong mục Connect. Nếu URL chưa có tham số SSL, thêm `?sslmode=require` (hoặc `&sslmode=require` nếu URL đã có tham số).
2. Mở SQL Editor và chạy lần lượt:
   - `database/schema.sql`
   - `database/ctu_all_2026.sql`
   - `database/admin_migration.sql`

## 3. Deploy trên Render

1. Kết nối Render với repository private ở trên.
2. Chọn tạo Blueprint từ repository; Render đọc cấu hình trong `render.yaml`.
3. Khi được hỏi `DATABASE_URL`, dán Session pooler URL của Supabase. `JWT_SECRET` được Render tự tạo.
4. Chờ build thành công rồi mở URL `onrender.com`. Kiểm tra `/api/health` trả về `success: true`.

## 4. Chuẩn bị demo

1. Đăng ký tài khoản học sinh thử nghiệm.
2. Cấp quyền admin cho tài khoản quản trị bằng `database/promote_admin_template.sql` trong SQL Editor; thay email mẫu trước khi chạy.
3. Đăng nhập lại, thử các luồng nhập điểm, sở thích, gợi ý, tra cứu ngành và trang admin.

## Lưu ý gói miễn phí

- Render Free đưa web service về trạng thái ngủ sau 15 phút không có request; lần truy cập đầu sau đó có thể mất khoảng một phút để khởi động.
- Supabase Free có thể tạm dừng project sau một tuần ít hoạt động. Dữ liệu vẫn được giữ và project có thể được khôi phục.
- Không nhập thông tin cá nhân thật của học sinh vào bản demo công khai. Dùng tài khoản thử nghiệm.

Nếu cần link luôn phản hồi nhanh hoặc không muốn phụ thuộc giới hạn Free, cần chọn gói trả phí trước khi deploy; file cấu hình hiện không tự tạo dịch vụ có phí.
