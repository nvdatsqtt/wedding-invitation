import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  checkPinRateLimit,
  clearPinFailures,
  createSessionToken,
  isAdminRequestAuthenticated,
  isUsingDefaultPin,
  recordPinFailure,
  verifyAdminPin,
} from "@/lib/auth";
import { pinLoginSchema } from "@/types/wedding";

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return request.headers.get("x-real-ip") || "local-client";
}

/**
 * GET /api/admin/auth — Kiểm tra phiên đăng nhập Admin hiện tại.
 */
export async function GET() {
  const authenticated = await isAdminRequestAuthenticated();
  return NextResponse.json({
    authenticated,
    usingDefaultPin: isUsingDefaultPin(),
  });
}

/**
 * POST /api/admin/auth — Xác thực mã PIN 6 số, chống dò mã và cấp Cookie HttpOnly.
 */
export async function POST(request: NextRequest) {
  const clientKey = getClientIp(request);
  const limit = checkPinRateLimit(clientKey);
  if (!limit.allowed) {
    return NextResponse.json(
      {
        error: `Bạn đã nhập sai quá 5 lần. Vui lòng thử lại sau ${Math.ceil(limit.retryAfterSeconds / 60)} phút.`,
      },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = pinLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Mã PIN không hợp lệ" },
        { status: 400 }
      );
    }

    if (!verifyAdminPin(parsed.data.pin)) {
      recordPinFailure(clientKey);
      const after = checkPinRateLimit(clientKey);
      return NextResponse.json(
        {
          error:
            after.remainingAttempts > 0
              ? `Mã PIN chưa đúng. Còn ${after.remainingAttempts} lần thử.`
              : "Mã PIN sai quá nhiều lần. Tài khoản tạm khóa 15 phút.",
        },
        { status: 401 }
      );
    }

    clearPinFailures(clientKey);
    const token = createSessionToken();
    const response = NextResponse.json({
      authenticated: true,
      usingDefaultPin: isUsingDefaultPin(),
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });

    return response;
  } catch {
    return NextResponse.json(
      { error: "Yêu cầu đăng nhập không hợp lệ" },
      { status: 400 }
    );
  }
}

/**
 * DELETE /api/admin/auth — Đăng xuất và xóa Cookie phiên Admin.
 */
export async function DELETE() {
  const response = NextResponse.json({ authenticated: false });
  response.cookies.delete(ADMIN_COOKIE_NAME);
  return response;
}
