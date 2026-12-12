/**
 * Định nghĩa các loại hôn lễ được hỗ trợ trên thiệp mời và tham số URL (?le=...).
 */
export type CeremonyType = "thanh-hon" | "vu-quy" | "bao-hy";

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
