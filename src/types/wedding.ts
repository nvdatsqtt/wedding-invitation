import { z } from "zod";
import type { CeremonyEventMap, CeremonyType } from "@/lib/ceremony";

export type { CeremonyEventMap, CeremonyType } from "@/lib/ceremony";

/**
 * Cấu trúc đường dẫn toàn bộ hình ảnh trên thiệp cưới.
 * Lưu dưới dạng JSONB trong bảng wedding_config.media để dễ mở rộng mà không đổi schema.
 */
export interface WeddingMedia {
  envelopeLeft: string;
  envelopeRight: string;
  polaroid: string;
  bridePortrait: string;
  groomPortrait: string;
  album: [string, string, string, string, string, string, string];
  thankYouBg: string;
  toolbarAvatar: string;
  ogImage: string;
}

/**
 * Cấu hình tổng thể của thiệp cưới (1 bản ghi duy nhất id = "default").
 */
export interface WeddingConfig {
  id: string;
  groom_name: string;
  bride_name: string;
  ceremony_type: CeremonyType;
  ceremony_events: CeremonyEventMap;
  monogram_left: string;
  monogram_right: string;
  wedding_date: string; // Định dạng YYYY-MM-DD
  lunar_date_text: string;
  polaroid_caption: string;
  vertical_quote_left: string;
  vertical_quote_right: string;
  bride_father: string;
  bride_mother: string;
  bride_address: string;
  groom_father: string;
  groom_mother: string;
  groom_address: string;
  hospitality_note: string;
  rsvp_intro: string;
  thank_you_title: string;
  thank_you_body: string;
  music_url: string;
  music_title: string;
  enable_welcome_gate: boolean;
  enable_auto_scroll: boolean;
  likes_count: number;
  media: WeddingMedia;
  og_title_template: string;
  og_description: string;
  updated_at: string;
}

/**
 * Một sự kiện trong lịch trình đám cưới (ví dụ: Bữa cơm thân mật, Lễ thành hôn).
 */
export interface WeddingEvent {
  id: string;
  sort_order: number;
  enabled: boolean;
  title: string;
  time_label: string;
  date_label: string;
  lunar_label: string;
  venue_title: string;
  venue_address: string;
  map_url: string;
}

/**
 * Thông tin tài khoản ngân hàng / mã QR mừng cưới cho Cô dâu hoặc Chú rể.
 */
export interface GiftAccount {
  id: string;
  role_label: string;
  enabled: boolean;
  account_holder: string;
  bank_code: string;
  bank_name: string;
  account_number: string;
  custom_qr_url: string;
  sort_order: number;
}

export type GuestSide = "groom" | "bride" | "both";

/**
 * Bản ghi xác nhận tham dự (RSVP) của khách mời.
 */
export interface RsvpEntry {
  id: string;
  guest_name: string;
  attending: boolean;
  guest_count: number;
  guest_side: GuestSide;
  message: string;
  created_at: string;
}

/**
 * Bản ghi lời chúc phúc hiển thị trên luồng bong bóng nổi và sổ lưu bút.
 */
export interface WishEntry {
  id: string;
  sender_name: string;
  content: string;
  is_visible: boolean;
  created_at: string;
}

/**
 * Đường dẫn mời cá nhân hóa được tạo sẵn trong Admin để gửi qua Zalo/Messenger.
 */
export interface GuestLink {
  id: string;
  slug: string;
  guest_name: string;
  guest_side: GuestSide;
  created_at: string;
}

/**
 * Gói dữ liệu tổng hợp truyền xuống giao diện thiệp cưới công khai.
 */
export interface WeddingBundle {
  config: WeddingConfig;
  events: WeddingEvent[];
  giftAccounts: GiftAccount[];
  wishes: WishEntry[];
}

// ==============================================================================
// CÁC SCHEMA KIỂM TRA DỮ LIỆU ĐẦU VÀO (ZOD VALIDATION)
// ==============================================================================

const mediaUrlSchema = z.string().trim().max(1000, "Đường dẫn ảnh quá dài");

export const weddingMediaSchema = z.object({
  envelopeLeft: mediaUrlSchema,
  envelopeRight: mediaUrlSchema,
  polaroid: mediaUrlSchema,
  bridePortrait: mediaUrlSchema,
  groomPortrait: mediaUrlSchema,
  album: z.tuple([
    mediaUrlSchema,
    mediaUrlSchema,
    mediaUrlSchema,
    mediaUrlSchema,
    mediaUrlSchema,
    mediaUrlSchema,
    mediaUrlSchema,
  ]),
  thankYouBg: mediaUrlSchema,
  toolbarAvatar: mediaUrlSchema,
  ogImage: mediaUrlSchema,
});

export const ceremonyTypeSchema = z.enum(["thanh-hon", "vu-quy", "bao-hy"]);

export const ceremonyEventMapSchema = z.object({
  "thanh-hon": z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  "vu-quy": z.array(z.string().trim().min(1).max(40)).max(10).default([]),
  "bao-hy": z.array(z.string().trim().min(1).max(40)).max(10).default([]),
});

export const weddingConfigUpdateSchema = z.object({
  groom_name: z.string().trim().min(1, "Vui lòng nhập tên chú rể").max(80),
  bride_name: z.string().trim().min(1, "Vui lòng nhập tên cô dâu").max(80),
  ceremony_type: ceremonyTypeSchema.default("thanh-hon"),
  ceremony_events: ceremonyEventMapSchema.default({
    "thanh-hon": [],
    "vu-quy": [],
    "bao-hy": [],
  }),
  monogram_left: z.string().trim().min(1).max(3),
  monogram_right: z.string().trim().min(1).max(3),
  wedding_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Ngày cưới phải đúng định dạng YYYY-MM-DD"),
  lunar_date_text: z.string().trim().min(1).max(160),
  polaroid_caption: z.string().trim().min(1).max(60),
  vertical_quote_left: z.string().trim().min(1).max(120),
  vertical_quote_right: z.string().trim().min(1).max(120),
  bride_father: z.string().trim().max(100),
  bride_mother: z.string().trim().max(100),
  bride_address: z.string().trim().max(200).default(""),
  groom_father: z.string().trim().max(100),
  groom_mother: z.string().trim().max(100),
  groom_address: z.string().trim().max(200).default(""),
  hospitality_note: z.string().trim().max(300),
  rsvp_intro: z.string().trim().max(300),
  thank_you_title: z.string().trim().min(1).max(80),
  thank_you_body: z.string().trim().min(1).max(600),
  music_url: z.string().trim().max(1000),
  music_title: z.string().trim().max(120),
  enable_welcome_gate: z.boolean(),
  enable_auto_scroll: z.boolean(),
  media: weddingMediaSchema,
  og_title_template: z.string().trim().min(1).max(200),
  og_description: z.string().trim().min(1).max(300),
});

export const weddingEventSchema = z.object({
  id: z.string().trim().min(1).max(40),
  sort_order: z.number().int().min(0).max(50),
  enabled: z.boolean(),
  title: z.string().trim().min(1).max(120),
  time_label: z.string().trim().min(1).max(80),
  date_label: z.string().trim().min(1).max(40),
  lunar_label: z.string().trim().max(120),
  venue_title: z.string().trim().min(1).max(120),
  venue_address: z.string().trim().max(250),
  map_url: z
    .string()
    .trim()
    .max(1000)
    .refine(
      (val) => val === "" || /^https?:\/\//i.test(val),
      "Link bản đồ phải bắt đầu bằng http:// hoặc https://"
    ),
});

export const giftAccountSchema = z.object({
  id: z.string().trim().min(1).max(40),
  role_label: z.string().trim().min(1).max(40),
  enabled: z.boolean(),
  account_holder: z.string().trim().min(1, "Nhập tên chủ tài khoản").max(100),
  bank_code: z.string().trim().min(1).max(20),
  bank_name: z.string().trim().min(1).max(100),
  account_number: z
    .string()
    .trim()
    .min(4, "Số tài khoản tối thiểu 4 ký tự")
    .max(40),
  custom_qr_url: z.string().trim().max(1000),
  sort_order: z.number().int().min(0).max(10),
});

export const adminConfigUpdateSchema = z.object({
  config: weddingConfigUpdateSchema,
  events: z.array(weddingEventSchema).min(1).max(10),
  giftAccounts: z.array(giftAccountSchema).min(1).max(6),
});

export const rsvpCreateSchema = z.object({
  guest_name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập họ và tên của bạn")
    .max(100, "Tên không vượt quá 100 ký tự"),
  attending: z.boolean(),
  guest_count: z.number().int().min(1).max(10),
  guest_side: z.enum(["groom", "bride", "both"]),
  message: z.string().trim().max(400).optional().default(""),
});

export const wishCreateSchema = z.object({
  sender_name: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập tên của bạn")
    .max(80, "Tên không vượt quá 80 ký tự"),
  content: z
    .string()
    .trim()
    .min(2, "Vui lòng viết đôi lời chúc mừng")
    .max(300, "Lời chúc tối đa 300 ký tự"),
});

export const guestBulkCreateSchema = z.object({
  namesText: z
    .string()
    .trim()
    .min(1, "Vui lòng nhập ít nhất một tên khách mời")
    .max(5000),
  guest_side: z.enum(["groom", "bride", "both"]).default("both"),
});

export const pinLoginSchema = z.object({
  pin: z.string().regex(/^\d{6}$/, "Mã PIN phải gồm đúng 6 chữ số"),
});
