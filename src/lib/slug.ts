/**
 * Chuyển chuỗi tiếng Việt có dấu thành slug URL thân thiện, an toàn.
 * @param input Tên khách mời hoặc tiêu đề cần tạo slug.
 * @returns Chuỗi chữ thường không dấu nối bằng dấu gạch ngang.
 */
export function slugifyVietnamese(input: string): string {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "khach-moi";
}
