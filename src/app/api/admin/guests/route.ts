import { NextRequest, NextResponse } from "next/server";
import { isAdminRequestAuthenticated } from "@/lib/auth";
import {
  addGuestLinksBulk,
  deleteGuestLink,
  listGuestLinks,
} from "@/lib/repository";
import { guestBulkCreateSchema } from "@/types/wedding";

/**
 * GET /api/admin/guests — Lấy danh sách link mời cá nhân hóa đã tạo.
 */
export async function GET() {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const guests = await listGuestLinks();
  return NextResponse.json({ guests });
}

/**
 * POST /api/admin/guests — Tạo hàng loạt link mời từ danh sách tên (mỗi dòng 1 khách).
 */
export async function POST(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = guestBulkCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Danh sách không hợp lệ" },
        { status: 400 }
      );
    }

    const lines = parsed.data.namesText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const created = await addGuestLinksBulk(lines, parsed.data.guest_side);
    return NextResponse.json({ created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Không thể tạo link mời",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/admin/guests?id=... — Xóa một link mời cá nhân hóa.
 */
export async function DELETE(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID khách mời" }, { status: 400 });
  }

  await deleteGuestLink(id);
  return NextResponse.json({ deleted: true });
}
