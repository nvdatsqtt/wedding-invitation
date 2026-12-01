# Website Thiệp Cưới Online (`wedding-invitation`)

Website thiệp cưới trực tuyến **mobile-first** (phong cách hồng phấn phong bì ảnh, lấy cảm hứng bố cục từ mẫu `thiep-cuoi-60`), tích hợp **Module Quản trị (`/admin`)** tối ưu thao tác ngay trên điện thoại với bảo mật **PIN 6 số**, sẵn sàng triển khai miễn phí trên **Vercel + Supabase + Cloudflare**.

## Tính năng nổi bật
- **Giao diện Thiệp cưới Mobile-First (10 phần)**:
  - Màn hình chào phong bì có dấu sáp monogram, mở khóa nhạc nền mượt trên iOS Safari / Zalo WebView và tự động cuộn nhẹ (dừng ngay khi khách chạm).
  - Bìa phong bì ảnh, lịch tháng tự động đánh dấu ngày cưới, lời mời cá nhân hóa, chân dung cặp đôi + thơ dọc, thông tin gia đình hai bên, lịch trình 2 buổi lễ kèm Google Maps.
  - Album 7 ảnh bố cục `3-1-3` kèm **Lightbox vuốt phóng to** toàn màn hình.
  - Form **RSVP mở rộng** (tự điền sẵn tên khách từ link mời, chọn số người đi cùng, phía Nhà Trai / Nhà Gái, lời nhắn).
  - **Hộp Quà Yêu Thương (QR)**: tự sinh **VietQR** theo ngân hàng & số tài khoản hoặc dùng ảnh QR tải lên riêng, hỗ trợ phóng to và sao chép STK 1 chạm.
  - Bong bóng lời chúc nổi, nút thả tim và hiệu ứng **Bắn tim** toàn màn hình.
- **Cá nhân hóa khách mời & OG Meta động**: Hỗ trợ `/?to=Ten+Khach` hoặc link rút gọn `/m/[slug]` hiển thị tên riêng trong thiệp và cá nhân hóa tiêu đề/ảnh preview khi gửi qua Zalo, Messenger.
- **Module Quản trị (`/admin`)**:
  - Đăng nhập bằng **PIN 6 số** (bàn phím cảm ứng lớn cho điện thoại, khóa tạm sau 5 lần nhập sai, Cookie `HttpOnly` ký `HMAC-SHA256`).
  - Tự động nén và thu nhỏ ảnh phía trình duyệt trước khi upload lên **Supabase Storage**.
  - Thống kê & **xuất CSV (Excel)** danh sách RSVP, ẩn/hiện/xóa lời chúc và tạo hàng loạt link mời cá nhân hóa copy 1 chạm.

## Công nghệ sử dụng (Tech Stack)
- **Framework**: Next.js 16 (App Router, TypeScript) & React 19
- **Giao diện & Hiệu ứng**: Tailwind CSS v4, Motion (`motion/react`), Phosphor Icons (`@phosphor-icons/react`)
- **Dữ liệu & Lưu trữ**: Supabase (PostgreSQL + Storage) với chế độ Local JSON Fallback khi chạy dev offline
- **Kiểm thử & Kiểm tra đầu vào**: Zod & Vitest

## Chạy nhanh cục bộ (Local Dev)
Ở môi trường dev, nếu chưa điền biến Supabase, hệ thống tự động lưu tạm vào `data/local-store.json` để bạn trải nghiệm và chỉnh sửa đầy đủ mọi tính năng ngay lập tức:

```bash
cp .env.example .env.local
npm install
npm run dev
```

Truy cập:
- **Thiệp cưới cá nhân hóa**: `http://localhost:3003/?to=Anh+Nam`
- **Module Quản trị (`/admin`)**: `http://localhost:3003/admin` (mã PIN mặc định trong `.env.local` là `123456`)

## Biến môi trường

| Biến | Bắt buộc (Prod) | Mô tả |
| :--- | :---: | :--- |
| `ADMIN_PIN` | Có | Mã PIN 6 chữ số đăng nhập `/admin` (**bắt buộc đổi khỏi `123456`** khi deploy) |
| `SESSION_SECRET` | Có | Chuỗi bí mật ký Cookie phiên Admin (tối thiểu 32 ký tự ngẫu nhiên) |
| `NEXT_PUBLIC_SITE_URL` | Có | URL chính thức (ví dụ `https://wedding.tenmiencuaban.com`) để sinh URL `og:image` tuyệt đối |
| `NEXT_PUBLIC_SUPABASE_URL` | Có | Project URL của Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Có | Anon public key của Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | Có | Service role key (chỉ chạy ở Server Route Handlers, không lộ ra trình duyệt) |

## Tùy chỉnh ảnh cưới & nhạc nền MP3
1. Đăng nhập `/admin` bằng `ADMIN_PIN`.
2. Vào tab **Hình ảnh** để thay ảnh từng vị trí (phong bì, polaroid, chân dung, 7 ảnh album).
3. Vào tab **Cặp đôi** để tải lên tệp nhạc nền `.mp3` riêng của bạn (nếu để trống, hệ thống sẽ phát giai điệu nhẹ mặc định không lỗi).
4. Vào tab **Quà QR** để chọn ngân hàng và số tài khoản (tự sinh VietQR) hoặc tải ảnh QR riêng.

## Kiểm thử & Build
```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

## Tài liệu chi tiết
- Hướng dẫn triển khai **Supabase + Vercel + Cloudflare DNS**: [docs/deployment.md](./docs/deployment.md)
- Kiến trúc hệ thống: [docs/architecture.md](./docs/architecture.md)
- Hệ thống thiết kế & màu sắc: [docs/design_system.md](./docs/design_system.md)

## Giấy phép (License)
Phát hành theo giấy phép [MIT License](./LICENSE).
