import {
  composeOgImageBuffer,
  createFallbackOgBuffer,
  loadSourceImageBuffer,
} from "@/lib/og-image";
import { getWeddingBundle } from "@/lib/repository";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/og — Xuất ảnh preview Open Graph 1200×630 JPEG chuẩn Facebook & Zalo,
 * giữ trọn khung hình ảnh cưới không bị cắt mất mặt.
 */
export async function GET() {
  try {
    const { config } = await getWeddingBundle();
    const sourceUrl = config.media.ogImage || config.media.envelopeLeft;
    const rawBuffer = await loadSourceImageBuffer(sourceUrl);
    const jpegBuffer = await composeOgImageBuffer(rawBuffer);

    return new Response(new Uint8Array(jpegBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control":
          "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
      },
    });
  } catch {
    const fallbackBuffer = await createFallbackOgBuffer();
    return new Response(new Uint8Array(fallbackBuffer), {
      status: 200,
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=300",
      },
    });
  }
}
