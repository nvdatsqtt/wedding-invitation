# Kiến trúc Hệ thống — Wedding Invitation

## 1. Tổng quan
Ứng dụng xây dựng trên **Next.js App Router (TypeScript)** triển khai mô hình **Serverless SSR + API Route Handlers** trên Vercel, tối ưu cho người dùng mở link trực tiếp từ Zalo, Messenger và trình duyệt di động.

## 2. Lớp Lưu trữ Hai Chế độ (Dual-Mode Repository)
- **Production (Supabase Free Tier)**: Kích hoạt tự động khi có đủ biến `NEXT_PUBLIC_SUPABASE_URL` và `SUPABASE_SERVICE_ROLE_KEY`. Dữ liệu cấu hình, lịch trình, tài khoản QR, RSVP, lời chúc và link mời lưu trong PostgreSQL; tệp ảnh và nhạc nền lưu trong bucket `wedding-media`.
- **Local Fallback (`data/local-store.json` + `data/uploads/`)**: Khi chưa cấu hình Supabase, mọi thao tác đọc/ghi, upload ảnh/MP3 và chỉnh sửa trong `/admin` vẫn chạy hoàn chỉnh trên đĩa cục bộ để kiểm thử và phát triển không bị gián đoạn.

## 3. Bảo mật Module `/admin`
- Đăng nhập bằng **PIN 6 chữ số** (`ADMIN_PIN` trong biến môi trường), so sánh hằng số thời gian (`crypto.timingSafeEqual` trên hash SHA-256).
- **Rate Limiter**: Giới hạn tối đa 5 lần nhập sai liên tiếp trong 15 phút theo IP trước khi tạm khóa.
- **Session Cookie**: Ký `HMAC-SHA256` bằng `SESSION_SECRET`, thiết lập `HttpOnly`, `SameSite=Lax`, `Secure` (trên môi trường HTTPS), thời hạn 7 ngày.
- **Kiểm soát Upload**: Chỉ chấp nhận ảnh `JPEG/PNG/WebP` tối đa `5MB` và âm thanh `MP3` tối đa `12MB`. Phía trình duyệt Admin nén và thu nhỏ ảnh tự động trước khi gửi để tiết kiệm băng thông và dung lượng lưu trữ.
