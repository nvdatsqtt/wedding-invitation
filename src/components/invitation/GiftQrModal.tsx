"use client";

import { Check, Copy, MagnifyingGlassPlus, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { getGiftQrImageUrl } from "@/lib/vietqr";
import { GiftAccount } from "@/types/wedding";

interface GiftQrModalProps {
  open: boolean;
  accounts: GiftAccount[];
  onClose: () => void;
}

/**
 * Modal "Hộp Quà Yêu Thương" hiển thị mã QR VietQR / QR tùy chỉnh của Cô dâu & Chú rể,
 * hỗ trợ phóng to toàn màn hình và sao chép số tài khoản trong 1 chạm.
 */
export function GiftQrModal({ open, accounts, onClose }: GiftQrModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [zoomedAccount, setZoomedAccount] = useState<GiftAccount | null>(null);

  const visibleAccounts = accounts.filter((acc) => acc.enabled);

  async function handleCopy(account: GiftAccount) {
    try {
      await navigator.clipboard.writeText(account.account_number);
      setCopiedId(account.id);
      setTimeout(() => setCopiedId((prev) => (prev === account.id ? null : prev)), 2200);
    } catch {
      // Fallback nhẹ nếu trình duyệt webview chặn clipboard API
      setCopiedId(account.id);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] flex items-center justify-center bg-black/60 px-4 py-6"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[88dvh] w-full max-w-[390px] overflow-y-auto rounded-[16px] bg-white p-5 shadow-2xl"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hộp quà"
              className="absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F0EF] text-[#35302F] hover:bg-[#E4E0DF]"
            >
              <X size={18} weight="bold" />
            </button>

            <h3 className="text-center font-serif text-[24px] font-bold text-[#922B3E]">
              Hộp Quà Yêu Thương
            </h3>
            <p className="mt-1 text-center text-[13px] text-[#6F6060]">
              Quét QR code để gửi yêu thương trực tiếp tới:
            </p>

            <div className="mt-4 space-y-4">
              {visibleAccounts.map((acc) => {
                const qrUrl = getGiftQrImageUrl(acc);
                const isCopied = copiedId === acc.id;

                return (
                  <div
                    key={acc.id}
                    className="rounded-[12px] border border-[#EFB8C8]/70 bg-[#FAF7F8] p-4 text-center"
                  >
                    <span className="inline-block rounded-full bg-[#922B3E] px-3 py-0.5 text-[11px] font-semibold text-white">
                      {acc.role_label}
                    </span>

                    <div className="mx-auto mt-3 w-[176px] rounded-[10px] border border-[#E0E0E0] bg-white p-2 shadow-xs">
                      <img
                        src={qrUrl}
                        alt={`Mã QR mừng cưới ${acc.role_label}`}
                        className="h-auto w-full rounded-[6px] object-contain"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setZoomedAccount(acc)}
                      className="mt-2 inline-flex items-center gap-1 text-[12px] font-medium text-[#922B3E] hover:underline"
                    >
                      <MagnifyingGlassPlus size={14} weight="bold" />
                      <span>Phóng to QR của {acc.role_label}</span>
                    </button>

                    <div className="mt-2.5 space-y-0.5 text-[13px] text-[#35302F]">
                      <p className="font-semibold">{acc.account_holder}</p>
                      <p className="text-[#6F6060]">{acc.bank_name}</p>
                      <p className="font-mono text-[14px] font-semibold tracking-wider text-[#922B3E]">
                        {acc.account_number}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCopy(acc)}
                      className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#922B3E] px-4 py-1.5 text-[12px] font-medium text-white transition active:scale-[0.97] hover:bg-[#7A2232]"
                    >
                      {isCopied ? (
                        <>
                          <Check size={14} weight="bold" />
                          <span>Đã sao chép</span>
                        </>
                      ) : (
                        <>
                          <Copy size={14} weight="bold" />
                          <span>Sao chép số TK</span>
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="mt-4 w-full rounded-[8px] border border-[#E0E0E0] bg-[#F1F0EF] py-2.5 text-[13px] font-semibold text-[#35302F] hover:bg-[#E6E3E2]"
            >
              Đóng
            </button>
          </motion.div>

          {/* Overlay phóng to QR toàn màn hình */}
          {zoomedAccount && (
            <div
              className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-black/85 p-6"
              onClick={(e) => {
                e.stopPropagation();
                setZoomedAccount(null);
              }}
            >
              <div
                className="w-full max-w-[330px] rounded-[16px] bg-white p-5 text-center shadow-2xl"
                onClick={(e) => e.stopPropagation()}
              >
                <p className="font-serif text-[20px] font-bold text-[#922B3E]">
                  QR Mừng Cưới — {zoomedAccount.role_label}
                </p>
                <img
                  src={getGiftQrImageUrl(zoomedAccount)}
                  alt={`Phóng to QR ${zoomedAccount.role_label}`}
                  className="mx-auto mt-3 w-full max-w-[260px] rounded-[8px] border border-[#E0E0E0]"
                />
                <p className="mt-3 text-[14px] font-semibold text-[#35302F]">
                  {zoomedAccount.account_holder}
                </p>
                <p className="text-[13px] text-[#6F6060]">
                  {zoomedAccount.bank_name} • {zoomedAccount.account_number}
                </p>
                <button
                  type="button"
                  onClick={() => setZoomedAccount(null)}
                  className="mt-4 w-full rounded-full bg-[#922B3E] py-2 text-[13px] font-medium text-white"
                >
                  Đóng phóng to
                </button>
              </div>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
