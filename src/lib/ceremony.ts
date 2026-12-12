/**
 * Định nghĩa các loại hôn lễ được hỗ trợ trên thiệp mời và tham số URL (?le=...).
 */
export type CeremonyType = "thanh-hon" | "vu-quy" | "bao-hy";

/**
 * Bản đồ gắn danh sách ID sự kiện lịch trình sẽ hiển thị ứng với từng loại hôn lễ.
 */
export type CeremonyEventMap = Record<CeremonyType, string[]>;

export const DEFAULT_CEREMONY_EVENTS: CeremonyEventMap = {
  "thanh-hon": ["groom_ceremony", "bao_hy_party"],
  "vu-quy": ["bride_vu_quy", "bao_hy_party"],
  "bao-hy": ["bao_hy_party"],
};

export interface CeremonyOption {
  value: CeremonyType;
  label: string;
}

export const CEREMONY_OPTIONS: CeremonyOption[] = [
  { value: "thanh-hon", label: "Lễ Thành hôn" },
  { value: "vu-quy", label: "Lễ Vu quy" },
  { value: "bao-hy", label: "Lễ Báo hỷ" },
];

const CEREMONY_LABEL_MAP: Record<CeremonyType, string> = {
  "thanh-hon": "Lễ Thành hôn",
  "vu-quy": "Lễ Vu quy",
  "bao-hy": "Lễ Báo hỷ",
};

/**
 * Chuẩn hóa chuỗi tiếng Việt về dạng chữ thường không dấu, chỉ giữ chữ cái và số
 * để nhận diện linh hoạt khi người dùng tự sửa tham số trên URL.
 */
function normalizeCeremonyToken(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

/**
 * Phân giải loại hôn lễ từ tham số URL (?le=... hoặc ?type=...), hỗ trợ cả có dấu, không dấu và viết tắt.
 */
export function resolveCeremonyType(
  raw?: string | string[] | null,
  fallback: CeremonyType = "thanh-hon"
): CeremonyType {
  const value = Array.isArray(raw) ? raw[0] : raw;
  const trimmed = (value || "").trim();
  if (!trimmed) return fallback;

  const token = normalizeCeremonyToken(trimmed);
  if (token === "thanhhon" || token === "lethanhhon" || token === "th") {
    return "thanh-hon";
  }
  if (token === "vuquy" || token === "levuquy" || token === "vq") {
    return "vu-quy";
  }
  if (token === "baohy" || token === "lebaohy" || token === "bh") {
    return "bao-hy";
  }

  return fallback;
}

/**
 * Trả về tên hiển thị tiếng Việt chuẩn cho từng loại hôn lễ.
 */
export function getCeremonyLabel(type: CeremonyType): string {
  return CEREMONY_LABEL_MAP[type] ?? CEREMONY_LABEL_MAP["thanh-hon"];
}

/**
 * Tạo đường dẫn mời trực tiếp dạng ?to=...&le=... giúp dễ dàng chỉnh sửa tay từ URL mà không cần link rút gọn.
 */
export function buildQuickInviteUrl(
  origin: string,
  guestName: string,
  ceremonyType: CeremonyType
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const params = new URLSearchParams();
  const trimmedName = guestName.trim();
  if (trimmedName) {
    params.set("to", trimmedName);
  }
  params.set("le", ceremonyType);
  return `${cleanOrigin}/?${params.toString()}`;
}

/**
 * Chuẩn hóa dữ liệu cấu hình gắn lịch trình theo loại hôn lễ từ JSON/Supabase.
 */
export function normalizeCeremonyEventMap(
  raw: unknown,
  fallback: CeremonyEventMap = DEFAULT_CEREMONY_EVENTS
): CeremonyEventMap {
  const source =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};

  const pickIds = (key: CeremonyType): string[] => {
    const val = source[key];
    if (!Array.isArray(val)) return [...fallback[key]];
    return val
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  };

  return {
    "thanh-hon": pickIds("thanh-hon"),
    "vu-quy": pickIds("vu-quy"),
    "bao-hy": pickIds("bao-hy"),
  };
}

/**
 * Lọc danh sách sự kiện hiển thị theo loại hôn lễ đã chọn.
 * Nếu loại hôn lễ chưa gắn ID sự kiện nào khớp với danh sách hiện tại thì hiển thị toàn bộ sự kiện đang bật.
 */
export function filterEventsForCeremony<
  T extends { id: string; enabled: boolean },
>(
  events: T[],
  ceremonyType: CeremonyType,
  ceremonyEvents?: CeremonyEventMap
): T[] {
  const enabledEvents = events.filter((ev) => ev.enabled);
  const selectedIds = ceremonyEvents?.[ceremonyType];

  if (!selectedIds || selectedIds.length === 0) {
    return enabledEvents;
  }

  const knownIds = new Set(events.map((ev) => ev.id));
  const hasAnyValidMapping = selectedIds.some((id) => knownIds.has(id));
  if (!hasAnyValidMapping) {
    return enabledEvents;
  }

  const selectedSet = new Set(selectedIds);
  return enabledEvents.filter((ev) => selectedSet.has(ev.id));
}
