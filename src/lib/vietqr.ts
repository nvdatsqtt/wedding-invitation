import { GiftAccount } from "@/types/wedding";

/**
 * Trả về đường dẫn ảnh QR cho tài khoản mừng cưới.
 * Ưu tiên dùng ảnh QR tải lên riêng nếu có; nếu không sẽ tự động sinh URL chuẩn VietQR.
 * @param account Thông tin tài khoản ngân hàng (mã ngân hàng, số TK, chủ TK, QR tùy chỉnh).
 * @returns Đường dẫn URL ảnh QR sẵn sàng hiển thị trong thẻ img.
 */
export function getGiftQrImageUrl(
  account: Pick<
    GiftAccount,
    "bank_code" | "account_number" | "account_holder" | "custom_qr_url"
  >
): string {
  const custom = account.custom_qr_url.trim();
  if (custom.length > 0) {
    return custom;
  }

  const cleanBank = encodeURIComponent(account.bank_code.trim().toUpperCase());
  const cleanAccount = encodeURIComponent(
    account.account_number.replace(/\s+/g, "")
  );
  const cleanHolder = encodeURIComponent(account.account_holder.trim());

  return `https://img.vietqr.io/image/${cleanBank}-${cleanAccount}-compact2.png?accountName=${cleanHolder}`;
}
