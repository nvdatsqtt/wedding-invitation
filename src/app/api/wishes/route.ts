import { NextRequest, NextResponse } from "next/server";
import { addWish, listWishes } from "@/lib/repository";
import { wishCreateSchema } from "@/types/wedding";

/**
 * GET /api/wishes — Lấy danh sách lời chúc công khai để chạy luồng bong bóng nổi.
 */
export async function GET() {
  try {
    const wishes = await listWishes(false);
    return NextResponse.json({ wishes });
  } catch {
    return NextResponse.json(
      { error: "Không thể tải danh sách lời chúc" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/wishes — Lưu lời chúc mới từ khách mời.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = wishCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Lời chúc không hợp lệ" },
        { status: 400 }
      );
    }

    // Loại bỏ thẻ HTML thô nhằm giữ nội dung văn bản sạch
    const cleanName = parsed.data.sender_name.replace(/[<>]/g, "").trim();
    const cleanContent = parsed.data.content.replace(/[<>]/g, "").trim();

    const wish = await addWish({
      sender_name: cleanName,
      content: cleanContent,
    });

    return NextResponse.json({ wish }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể gửi lời chúc. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
