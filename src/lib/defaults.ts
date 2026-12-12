import { WeddingBundle } from "@/types/wedding";

/**
 * Danh sách ngân hàng Việt Nam hỗ trợ sinh mã VietQR chuẩn qua img.vietqr.io.
 */
export interface BankOption {
  code: string;
  name: string;
}

export const VIETNAM_BANKS: BankOption[] = [
  { code: "VCB", name: "Vietcombank" },
  { code: "TCB", name: "Techcombank" },
  { code: "MB", name: "MB Bank" },
  { code: "BIDV", name: "BIDV" },
  { code: "ICB", name: "VietinBank" },
  { code: "ACB", name: "ACB" },
  { code: "VPB", name: "VPBank" },
  { code: "TPB", name: "TPBank" },
  { code: "STB", name: "Sacombank" },
  { code: "VBA", name: "Agribank" },
  { code: "VIB", name: "VIB" },
  { code: "HDB", name: "HDBank" },
  { code: "SHB", name: "SHB" },
  { code: "MSB", name: "MSB" },
  { code: "OCB", name: "OCB" },
  { code: "CAKE", name: "CAKE by VPBank" },
  { code: "TIMO", name: "Timo" },
];

/**
 * Bộ dữ liệu mặc định chuẩn mẫu thiep-cuoi-60 để thiệp hiển thị trọn vẹn ngay từ lần khởi chạy đầu tiên.
 */
export const DEFAULT_WEDDING_BUNDLE: WeddingBundle = {
  config: {
    id: "default",
    groom_name: "Tuấn Minh",
    bride_name: "Mai Lan",
    ceremony_type: "thanh-hon",
    ceremony_events: {
      "thanh-hon": ["groom_ceremony", "bao_hy_party"],
      "vu-quy": ["bride_vu_quy", "bao_hy_party"],
      "bao-hy": ["bao_hy_party"],
    },
    monogram_left: "M",
    monogram_right: "L",
    wedding_date: "2026-05-28",
    lunar_date_text: "Tức Ngày 20 Tháng 03 Năm Bính Ngọ",
    polaroid_caption: "My Love",
    vertical_quote_left: "Em là bình yên anh muốn giữ",
    vertical_quote_right: "Anh là hạnh phúc em muốn trao.",
    bride_father: "ÔNG NGUYỄN TRI THANH",
    bride_mother: "BÀ LÊ THỊ HẢI",
    bride_address: "Thôn Hòn Dung, Xã Khánh Sơn, Tỉnh Khánh Hoà",
    groom_father: "ÔNG NGUYỄN VĂN TƯ",
    groom_mother: "BÀ LÊ THỊ MAI",
    groom_address: "Thôn Đồng Tâm, Xã Sông Hinh, Tỉnh Đắk Lắk",
    hospitality_note:
      "Sự hiện diện của Quý Khách là niềm vinh hạnh cho gia đình chúng tôi",
    rsvp_intro:
      "Vui lòng điền xác nhận để chúng mình đón tiếp và chuẩn bị được chu đáo hơn. Trân trọng!",
    thank_you_title: "Lời Cảm Ơn",
    thank_you_body:
      "Trân trọng cảm ơn Quý khách đã dành thời gian đến chung vui và chúc phúc cho chúng tôi. Sự hiện diện của Quý vị là niềm vinh hạnh và hạnh phúc lớn lao của gia đình chúng tôi.",
    music_url: "",
    music_title: "Nhạc nền đám cưới",
    enable_welcome_gate: true,
    enable_auto_scroll: true,
    likes_count: 52,
    media: {
      envelopeLeft: "/assets/demo/envelope-left.jpg",
      envelopeRight: "/assets/demo/envelope-right.jpg",
      polaroid: "/assets/demo/polaroid.jpg",
      bridePortrait: "/assets/demo/bride-portrait.jpg",
      groomPortrait: "/assets/demo/groom-portrait.jpg",
      album: [
        "/assets/demo/album-1.jpg",
        "/assets/demo/album-2.jpg",
        "/assets/demo/album-3.jpg",
        "/assets/demo/album-wide.jpg",
        "/assets/demo/envelope-left.jpg",
        "/assets/demo/envelope-right.jpg",
        "/assets/demo/polaroid.jpg",
      ],
      thankYouBg: "/assets/demo/thank-you-bg.jpg",
      toolbarAvatar: "/assets/demo/envelope-right.jpg",
      ogImage: "/assets/demo/envelope-left.jpg",
    },
    og_title_template:
      "Trân trọng kính mời {guest} — Thiệp cưới {groom} & {bride}",
    og_description:
      "Sự hiện diện của Quý Khách là niềm vinh hạnh cho gia đình chúng tôi",
    updated_at: "2026-05-01T00:00:00.000Z",
  },
  events: [
    {
      id: "groom_ceremony",
      sort_order: 1,
      enabled: true,
      title: "LỄ THÀNH HÔN",
      time_label: "12 : 30 , THỨ TƯ",
      date_label: "28 . 05 . 2026",
      lunar_label: "Tức Ngày 20 Tháng 03 Năm Bính Ngọ",
      venue_title: "TẠI TƯ GIA NHÀ TRAI",
      venue_address: "Thôn Đồng Tâm, Xã Sông Hinh, Tỉnh Đắk Lắk",
      map_url: "https://maps.google.com/?q=Song+Hinh+Dak+Lak",
    },
    {
      id: "bride_vu_quy",
      sort_order: 2,
      enabled: true,
      title: "LỄ VU QUY",
      time_label: "09 : 00 , THỨ TƯ",
      date_label: "28 . 05 . 2026",
      lunar_label: "Tức Ngày 20 Tháng 03 Năm Bính Ngọ",
      venue_title: "TẠI TƯ GIA NHÀ GÁI",
      venue_address: "Thôn Hòn Dung, Xã Khánh Sơn, Tỉnh Khánh Hoà",
      map_url: "https://maps.google.com/?q=Khanh+Son+Khanh+Hoa",
    },
    {
      id: "bao_hy_party",
      sort_order: 3,
      enabled: true,
      title: "TIỆC BÁO HỶ",
      time_label: "18 : 00 , CHỦ NHẬT",
      date_label: "31 . 05 . 2026",
      lunar_label: "Tức Ngày 23 Tháng 03 Năm Bính Ngọ",
      venue_title: "TẠI NHÀ HÀNG TIỆC CƯỚI",
      venue_address: "Trung tâm tiệc cưới / Nhà hàng",
      map_url: "https://maps.google.com/?q=Khanh+Hoa",
    },
  ],
  giftAccounts: [
    {
      id: "bride",
      role_label: "Cô dâu",
      enabled: true,
      account_holder: "NGUYEN MAI LAN",
      bank_code: "VCB",
      bank_name: "Vietcombank",
      account_number: "0123456789",
      custom_qr_url: "",
      sort_order: 1,
    },
    {
      id: "groom",
      role_label: "Chú rể",
      enabled: true,
      account_holder: "NGUYEN TUAN MINH",
      bank_code: "MB",
      bank_name: "MB Bank",
      account_number: "9876543210",
      custom_qr_url: "",
      sort_order: 2,
    },
  ],
  wishes: [
    {
      id: "seed-wish-1",
      sender_name: "Minh Hà",
      content: "Chúc hai bạn trăm năm hòa hợp, hạnh phúc viên mãn!",
      is_visible: true,
      created_at: "2026-05-01T08:00:00.000Z",
    },
    {
      id: "seed-wish-2",
      sender_name: "Gia đình Anh Hùng",
      content: "Chúc mừng đôi uyên ương sớm có tin vui nhé!",
      is_visible: true,
      created_at: "2026-05-01T09:15:00.000Z",
    },
    {
      id: "seed-wish-3",
      sender_name: "Hội bạn Đại học",
      content: "Chúc Tuấn Minh & Mai Lan mãi giữ lửa yêu thương như ngày đầu!",
      is_visible: true,
      created_at: "2026-05-01T10:30:00.000Z",
    },
  ],
};
