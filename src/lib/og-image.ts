import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import sharp from "sharp";

export const OG_WIDTH = 1200;
export const OG_HEIGHT = 630;

/**
 * Tạo URL ảnh Open Graph chuẩn /api/og kèm tham số phiên bản ?v=...
 * để Facebook/Zalo tự làm mới cache khi thay đổi ảnh trong Admin.
 */
export function buildOgImageUrl(
  origin: string,
  rawImageUrl: string,
  updatedAt?: string
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const hash = crypto
    .createHash("sha256")
    .update(`${rawImageUrl}|${updatedAt ?? ""}`)
    .digest("hex")
    .slice(0, 12);
  return `${cleanOrigin}/api/og?v=${hash}`;
}

/**
 * Tải Buffer ảnh nguồn từ URL công khai, tệp upload cục bộ (/api/media/...) hoặc thư mục public/.
 */
export async function loadSourceImageBuffer(rawUrl: string): Promise<Buffer> {
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    const res = await fetch(trimmed, {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    if (!res.ok) {
      throw new Error(`Không tải được ảnh nguồn (${res.status})`);
    }
    const arrayBuffer = await res.arrayBuffer();
    return Buffer.from(arrayBuffer);
  }

  if (trimmed.startsWith("/api/media/")) {
    const fileName = path.basename(trimmed);
    const localPath = path.join(process.cwd(), "data", "uploads", fileName);
    return fs.readFile(localPath);
  }

  const relativePublic = trimmed.replace(/^\/+/, "");
  const publicPath = path.join(process.cwd(), "public", relativePublic);
  return fs.readFile(publicPath);
}

/**
 * Chuyển đổi ảnh gốc (dọc, vuông hoặc ngang) sang JPEG 1200×630 chuẩn Facebook/Zalo
 * mà vẫn giữ trọn khuôn mặt và chủ thể chính.
 */
export async function composeOgImageBuffer(
  inputBuffer: Buffer
): Promise<Buffer> {
  const orientedBuffer = await sharp(inputBuffer).rotate().toBuffer();
  const meta = await sharp(orientedBuffer).metadata();
  const width = meta.width ?? OG_WIDTH;
  const height = meta.height ?? OG_HEIGHT;

  // Ảnh vốn đã ngang rộng (>= 1.6) chỉ cần chuẩn hóa kích thước và neo phía trên để không cắt đầu
  if (width / Math.max(height, 1) >= 1.6) {
    return sharp(orientedBuffer)
      .resize(OG_WIDTH, OG_HEIGHT, {
        fit: "cover",
        position: "north",
      })
      .jpeg({ quality: 88, mozjpeg: true })
      .toBuffer();
  }

  // Ảnh dọc hoặc vuông: đặt trọn ảnh chính ở giữa trên nền mờ lấy từ chính bức ảnh để giữ đủ mặt và váy cưới
  const blurredBackground = await sharp(orientedBuffer)
    .resize(OG_WIDTH, OG_HEIGHT, {
      fit: "cover",
      position: "centre",
    })
    .blur(26)
    .modulate({ brightness: 1.06, saturation: 0.85 })
    .toBuffer();

  const foreground = await sharp(orientedBuffer)
    .resize(1148, 578, {
      fit: "inside",
      withoutEnlargement: false,
    })
    .extend({
      top: 6,
      bottom: 6,
      left: 6,
      right: 6,
      background: "#ffffff",
    })
    .toBuffer();

  return sharp(blurredBackground)
    .composite([{ input: foreground, gravity: "center" }])
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

/**
 * Tạo ảnh dự phòng hồng phấn 1200×630 khi ảnh nguồn tạm thời không đọc được.
 */
export async function createFallbackOgBuffer(): Promise<Buffer> {
  return sharp({
    create: {
      width: OG_WIDTH,
      height: OG_HEIGHT,
      channels: 3,
      background: { r: 239, g: 184, b: 200 },
    },
  })
    .jpeg({ quality: 85 })
    .toBuffer();
}
