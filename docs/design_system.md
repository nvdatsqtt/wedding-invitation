# Hệ thống Thiết kế (Design System) — Thiệp Cưới Hồng Phấn Phong Bì Ảnh

## 1. Design Read & Cấu hình 3 Dials
- **Design Read:** *Mobile-first Vietnamese romantic stationery invitation for wedding guests on Zalo/Messenger, with an airy blush-pink & editorial serif language faithful to CineLove `thiep-cuoi-60`, paired with a clean high-contrast mobile admin studio.*
- **Dials:**
  - `DESIGN_VARIANCE: 7` (bố cục thiệp tinh tế có điểm nhấn chéo và khung polaroid bất đối xứng nhẹ)
  - `MOTION_INTENSITY: 6` (mở phong bì mượt, trượt tiết lộ nhẹ theo cuộn, tự cuộn êm và pháo tim toàn màn hình)
  - `VISUAL_DENSITY: 3` (khoảng thở giấy kem rộng rãi, dễ đọc trên màn hình điện thoại 390px)

## 2. Bảng màu khóa cứng (Color Consistency Lock)

| Token | Mã màu | Vai trò |
| :--- | :--- | :--- |
| `--color-canvas` | `#F1F0EF` | Nền giấy kem ngà ấm toàn trang thiệp |
| `--color-blush` | `#EFB8C8` | Khối lịch, dải chân dung, thẻ lịch trình, viền album `3px`, nền RSVP, thẻ quà mừng |
| `--color-burgundy` | `#922B3E` | Tên cặp đôi Hero, *"My Love"*, tiêu đề tháng lịch, tên khách mời cá nhân hóa, nút CTA tương phản cao |
| `--color-taupe` | `#6F6060` | Lời mời phụ, dấu `&`, phụ huynh 2 bên, ngày âm lịch, địa chỉ, lời dẫn RSVP |
| `--color-charcoal` | `#35302F` | Ngày cưới Hero, tiêu đề & nhãn form RSVP, Lời Cảm Ơn |
| `--color-polaroid` | `#EEEEEE` | Khung ảnh Polaroid |
| `--color-backdrop` | `#F0F2F5` | Nền ngoài bao quanh cột thiệp căn giữa trên Desktop |
| `--color-wish-pill` | `rgba(225, 117, 117, 0.78)` | Bong bóng lời chúc nổi (chữ trắng `#FFFFFF` dễ đọc trên nền ảnh) |

## 3. Hệ thống Typography tiếng Việt (`next/font/google`)
- **Script (`--font-script`)**: `Dancing Script` (`subsets: ["vietnamese", "latin"]`)
- **Editorial Serif (`--font-serif`)**: `Cormorant Garamond` (`subsets: ["vietnamese", "latin"]`, weights `400..700`, normal & italic)
- **UI Sans (`--font-sans`)**: `Be Vietnam Pro` (`subsets: ["vietnamese", "latin"]`)

## 4. Quy chuẩn Khung hình & Tương tác Mobile
- Mobile (`< 640px`): full-bleed `100%` chiều rộng, khóa `overflow-x: hidden`, chiều cao màn chào dùng `min-h-[100dvh]`.
- Desktop (`>= 640px`): căn giữa cột thiệp `max-w-[430px]`, đổ bóng mềm trên nền `#F0F2F5`.
- Thư viện icon duy nhất: `@phosphor-icons/react`.
