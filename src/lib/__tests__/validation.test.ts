import { describe, expect, it } from "vitest";
import { serializeRsvpsToCsv } from "@/lib/csv";
import { slugifyVietnamese } from "@/lib/slug";
import {
  pinLoginSchema,
  rsvpCreateSchema,
  wishCreateSchema,
} from "@/types/wedding";

describe("validation, slug & CSV export", () => {
  it("chuyển tên tiếng Việt có dấu sang slug sạch", () => {
    expect(slugifyVietnamese("Anh Đạt & Chị Phương")).toBe("anh-dat-chi-phuong");
    expect(slugifyVietnamese("   ")).toBe("khach-moi");
  });

  it("kiểm tra Zod schema cho RSVP, lời chúc và PIN", () => {
    expect(
      rsvpCreateSchema.safeParse({
        guest_name: "Anh Nam",
        attending: true,
        guest_count: 2,
        guest_side: "groom",
        message: "Chúc mừng!",
      }).success
    ).toBe(true);

    expect(
      rsvpCreateSchema.safeParse({
        guest_name: "",
        attending: true,
        guest_count: 2,
        guest_side: "groom",
      }).success
    ).toBe(false);

    expect(
      wishCreateSchema.safeParse({
        sender_name: "Hà",
        content: "Trăm năm hạnh phúc!",
      }).success
    ).toBe(true);

    expect(pinLoginSchema.safeParse({ pin: "868686" }).success).toBe(true);
    expect(pinLoginSchema.safeParse({ pin: "86" }).success).toBe(false);
  });

  it("xuất CSV có UTF-8 BOM và vô hiệu hóa formula injection", () => {
    const csv = serializeRsvpsToCsv([
      {
        id: "1",
        guest_name: "=SUM(A1:A2)",
        attending: true,
        guest_count: 2,
        guest_side: "bride",
        message: 'Chúc "hạnh phúc"',
        created_at: "2026-05-01T10:00:00Z",
      },
    ]);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain(`"'=SUM(A1:A2)"`);
    expect(csv).toContain(`"Chúc ""hạnh phúc"""`);
    expect(csv).toContain(`"Nhà Gái"`);
  });
});
