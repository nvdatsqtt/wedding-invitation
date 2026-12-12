import sharp from "sharp";
import { describe, expect, it } from "vitest";
import {
  buildOgImageUrl,
  composeOgImageBuffer,
  OG_HEIGHT,
  OG_WIDTH,
} from "./og-image";

describe("og-image helpers", () => {
  it("tạo URL /api/og kèm hash cache-busting thay đổi theo ảnh và thời gian cập nhật", () => {
    const url1 = buildOgImageUrl(
      "https://xuandinh.sqtt.site/",
      "/api/media/photo-1.webp",
      "2026-12-12T20:00:00Z"
    );
    const url2 = buildOgImageUrl(
      "https://xuandinh.sqtt.site",
      "/api/media/photo-2.webp",
      "2026-12-12T20:00:00Z"
    );

    expect(url1).toMatch(/^https:\/\/xuandinh\.sqtt\.site\/api\/og\?v=[a-f0-9]{12}$/);
    expect(url2).not.toBe(url1);
  });

  it("chuyển ảnh dọc 400x600 thành JPEG 1200x630 giữ trọn khung hình", async () => {
    const portraitPng = await sharp({
      create: {
        width: 400,
        height: 600,
        channels: 3,
        background: { r: 210, g: 160, b: 170 },
      },
    })
      .png()
      .toBuffer();

    const result = await composeOgImageBuffer(portraitPng);
    const meta = await sharp(result).metadata();

    expect(meta.format).toBe("jpeg");
    expect(meta.width).toBe(OG_WIDTH);
    expect(meta.height).toBe(OG_HEIGHT);
  });

  it("chuyển ảnh ngang 1600x900 thành JPEG 1200x630 chuẩn OG", async () => {
    const landscapePng = await sharp({
      create: {
        width: 1600,
        height: 900,
        channels: 3,
        background: { r: 180, g: 140, b: 150 },
      },
    })
      .png()
      .toBuffer();

    const result = await composeOgImageBuffer(landscapePng);
    const meta = await sharp(result).metadata();

    expect(meta.format).toBe("jpeg");
    expect(meta.width).toBe(OG_WIDTH);
    expect(meta.height).toBe(OG_HEIGHT);
  });
});
