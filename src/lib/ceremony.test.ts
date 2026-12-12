import { describe, expect, it } from "vitest";
import {
  buildQuickInviteUrl,
  getCeremonyLabel,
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
});
