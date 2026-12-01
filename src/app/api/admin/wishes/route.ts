import { NextRequest, NextResponse } from "next/server";
import { isAdminRequestAuthenticated } from "@/lib/auth";
import {
  deleteWish,
  listWishes,
  toggleWishVisibility,
} from "@/lib/repository";

/**
 * GET /api/admin/wishes — Lấy toàn bộ lời chúc (bao gồm lời chúc đã ẩn) cho Admin.
 */
export async function GET() {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const wishes = await listWishes(true);
  return NextResponse.json({ wishes });
}

/**
 * PATCH /api/admin/wishes — Bật hoặc tắt hiển thị một lời chúc.
 */
export async function PATCH(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = (await request.json()) as {
      id?: string;
      is_visible?: boolean;
    };
    if (!body.id || typeof body.is_visible !== "boolean") {
      return NextResponse.json(
        { error: "Thiếu id hoặc trạng thái hiển thị" },
        { status: 400 }
      );
    }
    await toggleWishVisibility(body.id, body.is_visible);
    return NextResponse.json({ updated: true });
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật trạng thái lời chúc" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/wishes?id=... — Xóa vĩnh viễn lời chúc.
 */
export async function DELETE(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID lời chúc" }, { status: 400 });
  }

  await deleteWish(id);
  return NextResponse.json({ deleted: true });
}
