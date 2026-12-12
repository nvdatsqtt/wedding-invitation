-- ==============================================================================
-- LƯỢC ĐỒ CƠ SỞ DỮ LIỆU SUPABASE (POSTGRESQL) - WEBSITE THIỆP CƯỚI ONLINE
-- Hướng dẫn: Dán toàn bộ nội dung này vào SQL Editor trong Supabase Dashboard và bấm Run.
-- Sau đó vào Storage -> Create Bucket -> đặt tên "wedding-media" -> bật Public Bucket.
-- ==============================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Cấu hình tổng thể thiệp cưới (luôn giữ 1 bản ghi duy nhất id = 'default')
CREATE TABLE IF NOT EXISTS wedding_config (
  id TEXT PRIMARY KEY DEFAULT 'default',
  groom_name TEXT NOT NULL DEFAULT 'Tuấn Minh',
  bride_name TEXT NOT NULL DEFAULT 'Mai Lan',
  ceremony_type TEXT NOT NULL DEFAULT 'thanh-hon',
  ceremony_events JSONB NOT NULL DEFAULT '{"thanh-hon":["groom_ceremony","bao_hy_party"],"vu-quy":["bride_vu_quy","bao_hy_party"],"bao-hy":["bao_hy_party"]}'::jsonb,
  monogram_left TEXT NOT NULL DEFAULT 'M',
  monogram_right TEXT NOT NULL DEFAULT 'L',
  wedding_date DATE NOT NULL DEFAULT '2026-05-28',
  lunar_date_text TEXT NOT NULL DEFAULT 'Tức Ngày 20 Tháng 03 Năm Bính Ngọ',
  polaroid_caption TEXT NOT NULL DEFAULT 'My Love',
  vertical_quote_left TEXT NOT NULL DEFAULT 'Em là bình yên anh muốn giữ',
  vertical_quote_right TEXT NOT NULL DEFAULT 'Anh là hạnh phúc em muốn trao.',
  bride_father TEXT NOT NULL DEFAULT 'ÔNG NGUYỄN TRI THANH',
  bride_mother TEXT NOT NULL DEFAULT 'BÀ LÊ THỊ HẢI',
  bride_address TEXT NOT NULL DEFAULT 'Thôn Hòn Dung, Xã Khánh Sơn, Tỉnh Khánh Hoà',
  groom_father TEXT NOT NULL DEFAULT 'ÔNG NGUYỄN VĂN TƯ',
  groom_mother TEXT NOT NULL DEFAULT 'BÀ LÊ THỊ MAI',
  groom_address TEXT NOT NULL DEFAULT 'Thôn Đồng Tâm, Xã Sông Hinh, Tỉnh Đắk Lắk',
  hospitality_note TEXT NOT NULL DEFAULT 'Sự hiện diện của Quý Khách là niềm vinh hạnh cho gia đình chúng tôi',
  rsvp_intro TEXT NOT NULL DEFAULT 'Vui lòng điền xác nhận để chúng mình đón tiếp và chuẩn bị được chu đáo hơn. Trân trọng!',
  thank_you_title TEXT NOT NULL DEFAULT 'Lời Cảm Ơn',
  thank_you_body TEXT NOT NULL DEFAULT 'Trân trọng cảm ơn Quý khách đã dành thời gian đến chung vui và chúc phúc cho chúng tôi. Sự hiện diện của Quý vị là niềm vinh hạnh và hạnh phúc lớn lao của gia đình chúng tôi.',
  music_url TEXT NOT NULL DEFAULT '',
  music_title TEXT NOT NULL DEFAULT 'Nhạc nền đám cưới',
  enable_welcome_gate BOOLEAN NOT NULL DEFAULT TRUE,
  enable_auto_scroll BOOLEAN NOT NULL DEFAULT TRUE,
  likes_count INTEGER NOT NULL DEFAULT 52,
  media JSONB NOT NULL DEFAULT '{}'::jsonb,
  og_title_template TEXT NOT NULL DEFAULT 'Trân trọng kính mời {guest} — Thiệp cưới {groom} & {bride}',
  og_description TEXT NOT NULL DEFAULT 'Sự hiện diện của Quý Khách là niềm vinh hạnh cho gia đình chúng tôi',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Lịch trình sự kiện (mặc định 2 buổi: Bữa cơm thân mật & Hôn lễ)
CREATE TABLE IF NOT EXISTS wedding_events (
  id TEXT PRIMARY KEY,
  sort_order INTEGER NOT NULL DEFAULT 0,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  title TEXT NOT NULL,
  time_label TEXT NOT NULL,
  date_label TEXT NOT NULL,
  lunar_label TEXT NOT NULL,
  venue_title TEXT NOT NULL,
  venue_address TEXT NOT NULL,
  map_url TEXT NOT NULL DEFAULT ''
);

-- 3. Tài khoản / QR Mừng cưới (Cô dâu & Chú rể)
CREATE TABLE IF NOT EXISTS gift_accounts (
  id TEXT PRIMARY KEY,
  role_label TEXT NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  account_holder TEXT NOT NULL,
  bank_code TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  account_number TEXT NOT NULL,
  custom_qr_url TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 0
);

-- 4. Danh sách xác nhận tham dự (RSVP)
CREATE TABLE IF NOT EXISTS rsvps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  attending BOOLEAN NOT NULL DEFAULT TRUE,
  guest_count INTEGER NOT NULL DEFAULT 1,
  guest_side TEXT NOT NULL DEFAULT 'both' CHECK (guest_side IN ('groom', 'bride', 'both')),
  message TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Sổ lưu bút / Lời chúc nổi
CREATE TABLE IF NOT EXISTS wishes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sender_name TEXT NOT NULL,
  content TEXT NOT NULL,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 6. Danh sách link mời cá nhân hóa lưu sẵn trong Admin
CREATE TABLE IF NOT EXISTS guest_links (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT UNIQUE NOT NULL,
  guest_name TEXT NOT NULL,
  guest_side TEXT NOT NULL DEFAULT 'both' CHECK (guest_side IN ('groom', 'bride', 'both')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Chỉ mục truy vấn nhanh
CREATE INDEX IF NOT EXISTS idx_rsvps_created_at ON rsvps (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_wishes_visible_created ON wishes (is_visible, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_guest_links_slug ON guest_links (slug);

-- Bật Row Level Security (mọi thao tác từ Next.js Server đi qua Service Role Key)
ALTER TABLE wedding_config ENABLE ROW LEVEL SECURITY;
ALTER TABLE wedding_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE gift_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvps ENABLE ROW LEVEL SECURITY;
ALTER TABLE wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE guest_links ENABLE ROW LEVEL SECURITY;
