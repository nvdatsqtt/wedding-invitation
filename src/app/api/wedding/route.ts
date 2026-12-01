import { NextResponse } from "next/server";
import { getWeddingBundle } from "@/lib/repository";

/**
 * GET /api/wedding — Lấy toàn bộ cấu hình thiệp, lịch trình, QR và lời chúc đang bật.
 */
export async function GET() {
  try {
    const bundle = await getWeddingBundle();
    return NextResponse.json(bundle, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Không thể tải dữ liệu thiệp cưới",
      },
      { status: 500 }
    );
  }
}
