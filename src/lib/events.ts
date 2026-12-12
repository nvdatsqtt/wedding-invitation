import { WeddingEvent } from "@/types/wedding";

export const MAX_WEDDING_EVENTS = 10;
export const MIN_WEDDING_EVENTS = 1;

export type EventPresetKey =
  | "bride_party"
  | "vu_quy"
  | "ceremony"
  | "bao_hy"
  | "custom";

export interface EventPresetTemplate {
  key: Exclude<EventPresetKey, "custom">;
  buttonLabel: string;
  title: string;
  time_label: string;
  venue_title: string;
  venue_address: string;
}

/**
 * Các mẫu gợi ý phổ biến cho đám cưới Việt Nam giúp tạo nhanh lịch trình trên điện thoại.
 */
export const EVENT_PRESETS: readonly EventPresetTemplate[] = [
  {
    key: "bride_party",
    buttonLabel: "Cơm thân mật Nhà Gái",
    title: "DỰ BỮA CƠM THÂN MẬT",
    time_label: "10 : 30 , THỨ TƯ",
    venue_title: "TẠI TƯ GIA NHÀ GÁI",
    venue_address: "Địa chỉ tư gia Nhà Gái",
  },
  {
    key: "vu_quy",
    buttonLabel: "Lễ Vu Quy",
    title: "LỄ VU QUY",
    time_label: "09 : 00 , THỨ TƯ",
    venue_title: "TẠI TƯ GIA NHÀ GÁI",
    venue_address: "Thôn Hòn Dung, Xã Khánh Sơn, Tỉnh Khánh Hoà",
  },
  {
    key: "ceremony",
    buttonLabel: "Hôn lễ Nhà Trai",
    title: "THAM DỰ HÔN LỄ",
    time_label: "12 : 30 , THỨ TƯ",
    venue_title: "TẠI TƯ GIA NHÀ TRAI",
    venue_address: "Địa chỉ tư gia Nhà Trai",
  },
  {
    key: "bao_hy",
    buttonLabel: "Tiệc Báo Hỷ",
    title: "TIỆC BÁO HỶ",
    time_label: "18 : 00 , CHỦ NHẬT",
    venue_title: "TẠI NHÀ HÀNG TIỆC CƯỚI",
    venue_address: "Trung tâm tiệc cưới / Nhà hàng...",
  },
];

/**
 * Chuyển chuỗi ngày YYYY-MM-DD sang dạng hiển thị "DD . MM . YYYY" dùng khi tạo sự kiện mới.
 */
export function formatWeddingDateDots(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "28 . 05 . 2026";
  return `${match[3]} . ${match[2]} . ${match[1]}`;
}

/**
 * Tạo đối tượng sự kiện mới với ID duy nhất và đầy đủ giá trị mặc định hợp lệ để lưu ngay.
 * @param params Số lượng sự kiện hiện tại, ngày mặc định và loại mẫu gợi ý.
 * @returns Đối tượng WeddingEvent mới hợp lệ với weddingEventSchema.
 */
export function createNewWeddingEvent(params: {
  existingCount: number;
  defaultDateLabel: string;
  defaultLunarLabel: string;
  preset?: EventPresetKey;
}): WeddingEvent {
  const presetItem = EVENT_PRESETS.find((p) => p.key === params.preset);
  const rand = Math.random().toString(36).slice(2, 6);
  const stamp = Date.now().toString(36).slice(-6);

  return {
    id: `evt_${stamp}_${rand}`,
    sort_order: params.existingCount + 1,
    enabled: true,
    title: presetItem?.title ?? "TIỆC MỪNG HÔN LỄ",
    time_label: presetItem?.time_label ?? "11 : 00 , THỨ BẢY",
    date_label: params.defaultDateLabel || "28 . 05 . 2026",
    lunar_label: params.defaultLunarLabel || "",
    venue_title: presetItem?.venue_title ?? "TẠI ĐỊA ĐIỂM TỔ CHỨC",
    venue_address: presetItem?.venue_address ?? "",
    map_url: "",
  };
}

/**
 * Di chuyển một sự kiện từ vị trí fromIndex sang toIndex và đánh lại sort_order liên tục từ 1.
 */
export function reorderWeddingEvents(
  events: WeddingEvent[],
  fromIndex: number,
  toIndex: number
): WeddingEvent[] {
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= events.length ||
    toIndex >= events.length ||
    fromIndex === toIndex
  ) {
    return events;
  }

  const next = [...events];
  const [moved] = next.splice(fromIndex, 1);
  if (!moved) return events;
  next.splice(toIndex, 0, moved);

  return next.map((ev, idx) => ({ ...ev, sort_order: idx + 1 }));
}

/**
 * Xóa một sự kiện tại vị trí index nếu danh sách vẫn đảm bảo còn tối thiểu 1 sự kiện.
 */
export function removeWeddingEvent(
  events: WeddingEvent[],
  index: number
): WeddingEvent[] {
  if (
    events.length <= MIN_WEDDING_EVENTS ||
    index < 0 ||
    index >= events.length
  ) {
    return events;
  }

  return events
    .filter((_, i) => i !== index)
    .map((ev, idx) => ({ ...ev, sort_order: idx + 1 }));
}
