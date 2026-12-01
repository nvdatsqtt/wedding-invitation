import { describe, expect, it } from "vitest";
import { buildWeddingCalendar } from "@/lib/calendar";

describe("buildWeddingCalendar", () => {
  it("sinh đúng lịch tháng 05/2026 và đánh dấu ngày 28", () => {
    const cal = buildWeddingCalendar("2026-05-28");
    expect(cal.headerLabel).toBe("Tháng 05.2026");
    expect(cal.heroDateLabel).toBe("28.05.2026");
    expect(cal.weekdays[0]).toBe("Mon");

    // 01/05/2026 là Thứ 6 -> 4 ô trống đầu (Mon..Thu)
    expect(cal.cells.slice(0, 4).every((c) => c.day === null)).toBe(true);
    expect(cal.cells[4]?.day).toBe(1);

    const marked = cal.cells.filter((c) => c.isWeddingDay);
    expect(marked).toHaveLength(1);
    expect(marked[0]?.day).toBe(28);
  });

  it("xử lý chuẩn tháng 2 năm nhuận (29/02/2024)", () => {
    const cal = buildWeddingCalendar("2024-02-29");
    expect(cal.headerLabel).toBe("Tháng 02.2024");
    const dayNumbers = cal.cells.filter((c) => c.day !== null).map((c) => c.day);
    expect(dayNumbers).toHaveLength(29);
    expect(cal.cells.find((c) => c.day === 29)?.isWeddingDay).toBe(true);
  });

  it("fallback an toàn nếu chuỗi ngày không hợp lệ", () => {
    const cal = buildWeddingCalendar("2026-02-31");
    expect(cal.headerLabel).toBe("Tháng 05.2026");
    expect(cal.weddingDay).toBe(28);
  });
});
