import { describe, expect, it } from "vitest";
import { getGiftQrImageUrl } from "@/lib/vietqr";

describe("getGiftQrImageUrl", () => {
  it("tự sinh URL VietQR hợp lệ khi không có QR tùy chỉnh", () => {
    const url = getGiftQrImageUrl({
      bank_code: "vcb",
      account_number: "0123 456 789",
      account_holder: "NGUYỄN MAI LAN",
      custom_qr_url: "",
    });
    expect(url).toContain("https://img.vietqr.io/image/VCB-0123456789-compact2.png");
    expect(url).toContain("accountName=NGUY%E1%BB%84N%20MAI%20LAN");
  });

  it("ưu tiên dùng ảnh QR tải lên riêng nếu có", () => {
    const url = getGiftQrImageUrl({
      bank_code: "MB",
      account_number: "987654",
      account_holder: "TUAN MINH",
      custom_qr_url: "/api/media/qr-custom.png",
    });
    expect(url).toBe("/api/media/qr-custom.png");
  });
});
