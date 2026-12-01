import { NextRequest, NextResponse } from "next/server";
import { isAdminRequestAuthenticated } from "@/lib/auth";
import { getWeddingBundle, updateAdminBundle } from "@/lib/repository";
import { adminConfigUpdateSchema } from "@/types/wedding";

/**
 * GET /api/admin/config — Đọc toàn bộ cấu hình hiện tại phục vụ trình chỉnh sửa Admin.
 */
export async function GET() {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }
  const bundle = await getWeddingBundle();
  return NextResponse.json(bundle);
}

/**
 * PUT /api/admin/config — Lưu cập nhật cấu hình cặp đôi, lịch trình và tài khoản QR.
 */
export async function PUT(request: NextRequest) {
  if (!(await isAdminRequestAuthenticated())) {
    return NextResponse.json({ error: "Chưa đăng nhập" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminConfigUpdateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue
            ? `${firstIssue.path.join(".")}: ${firstIssue.message}`
            : "Dữ liệu cấu hình không hợp lệ",
        },
        { status: 400 }
      );
    }

    const updated = await updateAdminBundle(parsed.data);
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Không thể lưu cấu hình",
      },
      { status: 500 }
    );
  }
}
