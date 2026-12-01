import crypto from "crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE_NAME = "wedding_admin_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // Phiên đăng nhập có hiệu lực 7 ngày
const RATE_LIMIT_MAX_ATTEMPTS = 5;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000; // Khóa tạm 15 phút nếu sai quá 5 lần

interface RateLimitRecord {
  failures: number;
  resetAt: number;
}

const attemptStore = new Map<string, RateLimitRecord>();

function getExpectedPin(): string {
  const envPin = process.env.ADMIN_PIN?.trim();
  if (envPin && /^\d{6}$/.test(envPin)) {
    return envPin;
  }
  return "123456";
}

function getSessionSecret(): string {
  const secret = process.env.SESSION_SECRET?.trim();
  if (secret && secret.length >= 16) {
    return secret;
  }
  return "dev-fallback-session-secret-change-in-production";
}

/**
 * Kiểm tra xem hệ thống có đang dùng mã PIN mặc định 123456 hay chưa cấu hình PIN riêng.
 * @returns true nếu đang dùng mã PIN mặc định.
 */
export function isUsingDefaultPin(): boolean {
  const envPin = process.env.ADMIN_PIN?.trim();
  return !envPin || envPin === "123456";
}

/**
 * Kiểm tra xem người dùng đang chạy trên môi trường Vercel production nhưng quên đổi PIN mặc định hay không.
 */
export function isProductionUnsafePin(): boolean {
  return process.env.VERCEL === "1" && isUsingDefaultPin();
}

/**
 * So sánh mã PIN 6 chữ số bằng phương pháp hằng số thời gian (chống timing attack).
 * @param inputPin Chuỗi PIN người dùng nhập.
 * @returns true nếu hợp lệ và khớp mã PIN cấu hình.
 */
export function verifyAdminPin(inputPin: string): boolean {
  if (!/^\d{6}$/.test(inputPin)) {
    return false;
  }
  const expected = getExpectedPin();
  const inputHash = crypto.createHash("sha256").update(inputPin).digest();
  const expectedHash = crypto.createHash("sha256").update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

/**
 * Tạo token phiên đăng nhập Admin được ký HMAC-SHA256 kèm thời điểm hết hạn.
 * @param nowMs Mốc thời gian hiện tại (ms), mặc định Date.now().
 * @returns Chuỗi token dạng payloadBase64.signatureHex.
 */
export function createSessionToken(nowMs = Date.now()): string {
  const payload = JSON.stringify({
    role: "admin",
    exp: nowMs + SESSION_TTL_MS,
  });
  const encodedPayload = Buffer.from(payload, "utf8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("hex");
  return `${encodedPayload}.${signature}`;
}

/**
 * Kiểm tra tính toàn vẹn chữ ký HMAC và thời hạn của token phiên Admin.
 * @param token Chuỗi token lấy từ cookie.
 * @param nowMs Mốc thời gian hiện tại (ms).
 * @returns true nếu token hợp lệ và chưa hết hạn.
 */
export function verifySessionToken(
  token: string | undefined,
  nowMs = Date.now()
): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [encodedPayload, signature] = parts;
  if (!encodedPayload || !signature) return false;

  const expectedSig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encodedPayload)
    .digest("hex");

  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8")
    ) as { role?: string; exp?: number };
    return (
      parsed.role === "admin" &&
      typeof parsed.exp === "number" &&
      parsed.exp > nowMs
    );
  } catch {
    return false;
  }
}

/**
 * Kiểm tra địa chỉ IP hiện tại có đang bị tạm khóa do nhập sai PIN quá số lần quy định không.
 */
export function checkPinRateLimit(
  clientKey: string,
  nowMs = Date.now()
): { allowed: boolean; remainingAttempts: number; retryAfterSeconds: number } {
  const record = attemptStore.get(clientKey);
  if (!record || record.resetAt <= nowMs) {
    return {
      allowed: true,
      remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS,
      retryAfterSeconds: 0,
    };
  }
  if (record.failures >= RATE_LIMIT_MAX_ATTEMPTS) {
    return {
      allowed: false,
      remainingAttempts: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((record.resetAt - nowMs) / 1000)),
    };
  }
  return {
    allowed: true,
    remainingAttempts: RATE_LIMIT_MAX_ATTEMPTS - record.failures,
    retryAfterSeconds: 0,
  };
}

/**
 * Ghi nhận một lần nhập sai PIN để phục vụ giới hạn tốc độ chống dò mã.
 */
export function recordPinFailure(clientKey: string, nowMs = Date.now()): void {
  const current = attemptStore.get(clientKey);
  if (!current || current.resetAt <= nowMs) {
    attemptStore.set(clientKey, {
      failures: 1,
      resetAt: nowMs + RATE_LIMIT_WINDOW_MS,
    });
    return;
  }
  attemptStore.set(clientKey, {
    failures: current.failures + 1,
    resetAt: current.resetAt,
  });
}

/**
 * Xóa bộ đếm lỗi sau khi đăng nhập thành công.
 */
export function clearPinFailures(clientKey: string): void {
  attemptStore.delete(clientKey);
}

/**
 * Xóa toàn bộ bộ đếm rate-limit (dùng cho unit test).
 */
export function resetRateLimiter(): void {
  attemptStore.clear();
}

/**
 * Kiểm tra trạng thái xác thực Admin trong ngữ cảnh Next.js Server Component hoặc Route Handler.
 */
export async function isAdminRequestAuthenticated(): Promise<boolean> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
    return verifySessionToken(token);
  } catch {
    return false;
  }
}
