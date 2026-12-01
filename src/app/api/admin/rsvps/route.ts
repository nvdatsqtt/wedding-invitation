import { NextRequest, NextResponse } from "next/server";
import { isAdminRequestAuthenticated } from "@/lib/auth";
import { serializeRsvpsToCsv } from "@/lib/csv";
import { deleteRsvp, listRsvps } from "@/lib/repository";

/**
 * GET /api/admin/rsvps — Trả về danh sách RSVP hoặc xuất tệp CSV (?format=csv).
 */
export async function GET(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const rsvps = await listRsvps();
  const format = request.nextUrl.searchParams.get("format");

  if (format === "csv") {
    const csvContent = serializeRsvpsToCsv(rsvps);
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="danh-sach-rsvp.csv"',
      },
    });
  }

  return NextResponse.json({ rsvps });
}

/**
 * DELETE /api/admin/rsvps?id=... — Xóa một bản ghi RSVP theo ID.
 */
export async function DELETE(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Thiếu ID bản ghi" }, { status: 400 });
  }

  await deleteRsvp(id);
  return NextResponse.json({ deleted: true });
}
