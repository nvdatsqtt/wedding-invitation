import { NextResponse } from "next/server";
import { incrementLikes } from "@/lib/repository";

/**
 * POST /api/likes — Ghi nhận một lượt thả tim của khách mời.
 */
export async function POST() {
  try {
    const likes_count = await incrementLikes();
    return NextResponse.json({ likes_count });
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật lượt thích" },
      { status: 500 }
    );
  }
}
