import { describe, expect, it } from "vitest";
import { DEFAULT_WEDDING_BUNDLE } from "@/lib/defaults";
import {
  createNewWeddingEvent,
  formatWeddingDateDots,
  MAX_WEDDING_EVENTS,
  removeWeddingEvent,
  reorderWeddingEvents,
} from "@/lib/events";
import { adminConfigUpdateSchema, weddingEventSchema } from "@/types/wedding";

describe("wedding events management", () => {
  it("tạo sự kiện mới theo preset Báo Hỷ với ID duy nhất và hợp lệ schema", () => {
    const ev = createNewWeddingEvent({
      existingCount: 2,
      defaultDateLabel: formatWeddingDateDots("2026-06-15"),
      defaultLunarLabel: "Tức Ngày 01 Tháng 05 Năm Bính Ngọ",
      preset: "bao_hy",
    });

    expect(ev.title).toBe("TIỆC BÁO HỶ");
    expect(ev.date_label).toBe("15 . 06 . 2026");
    expect(ev.sort_order).toBe(3);
    expect(ev.enabled).toBe(true);
    expect(weddingEventSchema.safeParse(ev).success).toBe(true);
  });

  it("sắp xếp lại thứ tự sự kiện và đánh lại sort_order liên tục", () => {
    const initial = DEFAULT_WEDDING_BUNDLE.events;
    const third = createNewWeddingEvent({
      existingCount: 2,
      defaultDateLabel: "30 . 05 . 2026",
      defaultLunarLabel: "",
      preset: "bao_hy",
    });
    const list = [...initial, third];

    const reordered = reorderWeddingEvents(list, 2, 0);
    expect(reordered.map((e) => e.id)).toEqual([
      third.id,
      initial[0]?.id,
      initial[1]?.id,
    ]);
    expect(reordered.map((e) => e.sort_order)).toEqual([1, 2, 3]);
  });

  it("xóa đúng sự kiện và bảo vệ không xóa khi chỉ còn 1 sự kiện", () => {
    const initial = DEFAULT_WEDDING_BUNDLE.events;
    const afterRemove = removeWeddingEvent(initial, 0);
    expect(afterRemove).toHaveLength(1);
    expect(afterRemove[0]?.id).toBe(initial[1]?.id);
    expect(afterRemove[0]?.sort_order).toBe(1);

    // Không cho phép xóa phần tử cuối cùng
    const stillOne = removeWeddingEvent(afterRemove, 0);
    expect(stillOne).toHaveLength(1);
    expect(stillOne[0]?.id).toBe(initial[1]?.id);
  });

  it("chấp nhận cấu hình có 3 sự kiện và từ chối vượt quá giới hạn tối đa", () => {
    const { id: _id, likes_count: _l, updated_at: _u, ...editableConfig } =
      DEFAULT_WEDDING_BUNDLE.config;
    void _id;
    void _l;
    void _u;

    const third = createNewWeddingEvent({
      existingCount: 2,
      defaultDateLabel: "02 . 06 . 2026",
      defaultLunarLabel: "Tức Ngày 17 Tháng 04",
      preset: "bao_hy",
    });
    third.venue_address = "TP. Nha Trang, Khánh Hòa";

    const okRes = adminConfigUpdateSchema.safeParse({
      config: editableConfig,
      events: [...DEFAULT_WEDDING_BUNDLE.events, third],
      giftAccounts: DEFAULT_WEDDING_BUNDLE.giftAccounts,
    });
    expect(okRes.success).toBe(true);

    const tooMany = Array.from({ length: MAX_WEDDING_EVENTS + 1 }, (_, i) => ({
      ...third,
      id: `evt_${i}`,
      sort_order: i + 1,
    }));
    const failRes = adminConfigUpdateSchema.safeParse({
      config: editableConfig,
      events: tooMany,
      giftAccounts: DEFAULT_WEDDING_BUNDLE.giftAccounts,
    });
    expect(failRes.success).toBe(false);
  });
});
