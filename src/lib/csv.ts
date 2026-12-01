import { RsvpEntry } from "@/types/wedding";

function escapeCsvCell(raw: string): string {
  // Chống CSV Formula Injection khi mở tệp bằng Microsoft Excel / Google Sheets
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

const SIDE_LABELS: Record<RsvpEntry["guest_side"], string> = {
  groom: "Nhà Trai",
  bride: "Nhà Gái",
  both: "Cả hai bên",
};

/**
 * Chuyển danh sách xác nhận tham dự (RSVP) sang chuỗi CSV có UTF-8 BOM để mở trực tiếp trên Excel không lỗi font tiếng Việt.
 * @param rsvps Danh sách bản ghi RSVP.
 * @returns Nội dung CSV hoàn chỉnh.
 */
export function serializeRsvpsToCsv(rsvps: RsvpEntry[]): string {
  const headers = [
    "Họ và tên",
    "Trạng thái",
    "Số người đi cùng",
    "Khách phía",
    "Lời nhắn",
    "Thời gian gửi",
  ];

  const rows = rsvps.map((entry) => [
    escapeCsvCell(entry.guest_name),
    escapeCsvCell(entry.attending ? "Sẽ tham dự" : "Bận / Rất tiếc"),
    escapeCsvCell(String(entry.attending ? entry.guest_count : 0)),
    escapeCsvCell(SIDE_LABELS[entry.guest_side]),
    escapeCsvCell(entry.message || ""),
    escapeCsvCell(entry.created_at),
  ]);

  return `\uFEFF${[headers.map(escapeCsvCell).join(","), ...rows.map((r) => r.join(","))].join("\n")}`;
}
