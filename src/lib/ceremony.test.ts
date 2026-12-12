import { describe, expect, it } from "vitest";
import {
  buildQuickInviteUrl,
  DEFAULT_CEREMONY_EVENTS,
  filterEventsForCeremony,
  getCeremonyLabel,
  normalizeCeremonyEventMap,
  resolveCeremonyType,
} from "./ceremony";

describe("ceremony helpers", () => {
  it("nhận diện đúng 3 mã chuẩn", () => {
    expect(resolveCeremonyType("thanh-hon")).toBe("thanh-hon");
    expect(resolveCeremonyType("vu-quy")).toBe("vu-quy");
    expect(resolveCeremonyType("bao-hy")).toBe("bao-hy");
  });

  it("nhận diện linh hoạt biến thể tiếng Việt có dấu, không dấu và viết tắt", () => {
    expect(resolveCeremonyType("Lễ Vu quy")).toBe("vu-quy");
    expect(resolveCeremonyType("vu quy")).toBe("vu-quy");
    expect(resolveCeremonyType("vq")).toBe("vu-quy");

    expect(resolveCeremonyType("Lễ Báo hỷ")).toBe("bao-hy");
    expect(resolveCeremonyType("bao hy")).toBe("bao-hy");
    expect(resolveCeremonyType("bh")).toBe("bao-hy");

    expect(resolveCeremonyType("Lễ Thành hôn")).toBe("thanh-hon");
    expect(resolveCeremonyType("th")).toBe("thanh-hon");
  });

  it("trả về giá trị fallback khi tham số rỗng hoặc không hợp lệ", () => {
    expect(resolveCeremonyType(undefined, "vu-quy")).toBe("vu-quy");
    expect(resolveCeremonyType("", "bao-hy")).toBe("bao-hy");
    expect(resolveCeremonyType("khong-hop-le", "vu-quy")).toBe("vu-quy");
    expect(resolveCeremonyType(["bao-hy", "vu-quy"])).toBe("bao-hy");
  });

  it("trả về nhãn tiếng Việt chính xác", () => {
    expect(getCeremonyLabel("thanh-hon")).toBe("Lễ Thành hôn");
    expect(getCeremonyLabel("vu-quy")).toBe("Lễ Vu quy");
    expect(getCeremonyLabel("bao-hy")).toBe("Lễ Báo hỷ");
  });

  it("sinh URL mời nhanh chuẩn khi có và không có tên khách", () => {
    expect(
      buildQuickInviteUrl("https://thiep.example.com/", "Anh Nam", "vu-quy")
    ).toBe("https://thiep.example.com/?to=Anh+Nam&le=vu-quy");

    expect(
      buildQuickInviteUrl("https://thiep.example.com", "   ", "bao-hy")
    ).toBe("https://thiep.example.com/?le=bao-hy");
  });

  it("lọc đúng danh sách lịch trình theo loại hôn lễ và bỏ qua sự kiện bị ẩn", () => {
    const events = [
      { id: "groom_ceremony", enabled: true },
      { id: "bride_vu_quy", enabled: true },
      { id: "bao_hy_party", enabled: true },
      { id: "hidden_event", enabled: false },
    ];

    const map = {
      "thanh-hon": ["groom_ceremony", "bao_hy_party", "hidden_event"],
      "vu-quy": ["bride_vu_quy", "bao_hy_party"],
      "bao-hy": ["bao_hy_party"],
    };

    expect(
      filterEventsForCeremony(events, "thanh-hon", map).map((e) => e.id)
    ).toEqual(["groom_ceremony", "bao_hy_party"]);

    expect(
      filterEventsForCeremony(events, "vu-quy", map).map((e) => e.id)
    ).toEqual(["bride_vu_quy", "bao_hy_party"]);

    expect(
      filterEventsForCeremony(events, "bao-hy", map).map((e) => e.id)
    ).toEqual(["bao_hy_party"]);
  });

  it("fallback về toàn bộ sự kiện đang bật khi loại lễ chưa gắn sự kiện hoặc ID không khớp", () => {
    const events = [
      { id: "evt_1", enabled: true },
      { id: "evt_2", enabled: true },
      { id: "evt_3", enabled: false },
    ];

    expect(
      filterEventsForCeremony(events, "vu-quy", {
        "thanh-hon": ["evt_1"],
        "vu-quy": [],
        "bao-hy": ["khong_ton_tai"],
      }).map((e) => e.id)
    ).toEqual(["evt_1", "evt_2"]);

    expect(
      filterEventsForCeremony(events, "bao-hy", {
        "thanh-hon": ["evt_1"],
        "vu-quy": [],
        "bao-hy": ["khong_ton_tai"],
      }).map((e) => e.id)
    ).toEqual(["evt_1", "evt_2"]);
  });

  it("chuẩn hóa map gắn sự kiện từ dữ liệu thiếu hoặc sai định dạng", () => {
    expect(normalizeCeremonyEventMap(null)).toEqual(DEFAULT_CEREMONY_EVENTS);
    expect(
      normalizeCeremonyEventMap({
        "vu-quy": ["bride_vu_quy", " ", 123],
      })
    ).toEqual({
      "thanh-hon": DEFAULT_CEREMONY_EVENTS["thanh-hon"],
      "vu-quy": ["bride_vu_quy"],
      "bao-hy": DEFAULT_CEREMONY_EVENTS["bao-hy"],
    });
  });
});
