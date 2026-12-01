import { NextRequest, NextResponse } from "next/server";
import { addRsvp } from "@/lib/repository";
import { rsvpCreateSchema } from "@/types/wedding";

/**
 * POST /api/rsvp — Tiếp nhận và lưu xác nhận tham dự của khách mời.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = rsvpCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Dữ liệu không hợp lệ" },
        { status: 400 }
      );
    }

    const saved = await addRsvp(parsed.data);
    return NextResponse.json({ rsvp: saved }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể gửi xác nhận tham dự. Vui lòng thử lại." },
      { status: 500 }
    );
  }
}
