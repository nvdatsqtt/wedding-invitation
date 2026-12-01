import { beforeEach, describe, expect, it } from "vitest";
import {
  checkPinRateLimit,
  clearPinFailures,
  createSessionToken,
  recordPinFailure,
  resetRateLimiter,
  verifyAdminPin,
  verifySessionToken,
} from "@/lib/auth";

describe("auth & rate limiter", () => {
  beforeEach(() => {
    resetRateLimiter();
  });

  it("xác thực đúng PIN 6 số và từ chối PIN sai định dạng", () => {
    expect(verifyAdminPin("123456")).toBe(true);
    expect(verifyAdminPin("654321")).toBe(false);
    expect(verifyAdminPin("12345")).toBe(false);
    expect(verifyAdminPin("abcdef")).toBe(false);
  });

  it("ký và kiểm tra hợp lệ HMAC session token, từ chối token giả mạo hoặc hết hạn", () => {
    const now = 1_700_000_000_000;
    const token = createSessionToken(now);
    expect(verifySessionToken(token, now + 1000)).toBe(true);

    // Giả mạo chữ ký
    const tampered = `${token.slice(0, -4)}0000`;
    expect(verifySessionToken(tampered, now + 1000)).toBe(false);

    // Hết hạn sau 8 ngày
    expect(verifySessionToken(token, now + 8 * 24 * 60 * 60 * 1000)).toBe(false);
  });

  it("khóa IP sau 5 lần nhập sai PIN liên tiếp trong 15 phút", () => {
    const ip = "192.168.1.99";
    const t0 = 1_700_000_000_000;
    for (let i = 0; i < 5; i++) {
      expect(checkPinRateLimit(ip, t0).allowed).toBe(true);
      recordPinFailure(ip, t0);
    }

    const blocked = checkPinRateLimit(ip, t0 + 10_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);

    // Sau khi đăng nhập đúng hoặc hết 15 phút phải mở khóa
    expect(checkPinRateLimit(ip, t0 + 16 * 60 * 1000).allowed).toBe(true);
    clearPinFailures(ip);
    expect(checkPinRateLimit(ip, t0 + 10_000).allowed).toBe(true);
  });
});
