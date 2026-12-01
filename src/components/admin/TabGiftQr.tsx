"use client";

import { Trash, UploadSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { VIETNAM_BANKS } from "@/lib/defaults";
import { compressImageOnClient } from "@/lib/image-compress";
import { getGiftQrImageUrl } from "@/lib/vietqr";
import { GiftAccount } from "@/types/wedding";

interface TabGiftQrProps {
  accounts: GiftAccount[];
  onChange: (next: GiftAccount[]) => void;
}

/**
 * Tab 4 trong Admin: Cấu hình tài khoản ngân hàng (tự sinh VietQR xem trước ngay)
 * hoặc tải lên ảnh QR tùy chỉnh cho Cô dâu & Chú rể.
 */
export function TabGiftQr({ accounts, onChange }: TabGiftQrProps) {
  const [uploadingId, setUploadingId] = useState<string | null>(null);
  const [msg, setMsg] = useState("");

  function updateAccount(index: number, patch: Partial<GiftAccount>) {
    onChange(
      accounts.map((acc, idx) => (idx === index ? { ...acc, ...patch } : acc))
    );
  }

  async function handleUploadCustomQr(
    index: number,
    accountId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingId(accountId);
    setMsg("");
    try {
      const compressed = await compressImageOnClient(file, 1000, 0.9);
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("folder", "qr");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Tải ảnh QR thất bại");
      }
      updateAccount(index, { custom_qr_url: data.url });
      setMsg("Đã tải ảnh QR riêng! Nhớ bấm Lưu thay đổi.");
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Lỗi tải ảnh QR");
    } finally {
      setUploadingId(null);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-4">
      {msg && (
        <div className="rounded-[10px] bg-[#FDF2F5] border border-[#EFB8C8] px-3.5 py-2 text-[13px] font-medium text-[#922B3E]">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {accounts.map((acc, idx) => {
          const qrPreview = getGiftQrImageUrl(acc);
          const isBusy = uploadingId === acc.id;

          return (
            <section
              key={acc.id}
              className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[15px] font-bold text-[#922B3E]">
                  Tài khoản {acc.role_label}
                </h2>
                <label className="inline-flex items-center gap-1.5 text-[12px] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={acc.enabled}
                    onChange={(e) =>
                      updateAccount(idx, { enabled: e.target.checked })
                    }
                    className="accent-[#922B3E] h-4 w-4"
                  />
                  <span>Hiển thị</span>
                </label>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Ngân hàng (tự sinh VietQR)
                </label>
                <select
                  value={acc.bank_code}
                  onChange={(e) => {
                    const selected = VIETNAM_BANKS.find(
                      (b) => b.code === e.target.value
                    );
                    updateAccount(idx, {
                      bank_code: e.target.value,
                      bank_name: selected?.name || e.target.value,
                    });
                  }}
                  className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[14px]"
                >
                  {VIETNAM_BANKS.map((bank) => (
                    <option key={bank.code} value={bank.code}>
                      {bank.name} ({bank.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Số tài khoản
                </label>
                <input
                  type="text"
                  value={acc.account_number}
                  onChange={(e) =>
                    updateAccount(idx, { account_number: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 font-mono text-[14px]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Tên chủ tài khoản
                </label>
                <input
                  type="text"
                  value={acc.account_holder}
                  onChange={(e) =>
                    updateAccount(idx, { account_holder: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
                />
              </div>

              {/* Khung xem trước mã QR */}
              <div className="rounded-[10px] bg-[#FAF7F8] p-3 text-center">
                <p className="text-[11px] font-medium text-[#6F6060] mb-2">
                  {acc.custom_qr_url
                    ? "Đang dùng ảnh QR tải lên riêng"
                    : "Đang dùng mã VietQR tự động"}
                </p>
                <img
                  src={qrPreview}
                  alt={`Xem trước QR ${acc.role_label}`}
                  className="mx-auto w-[160px] rounded-[8px] border border-[#E0E0E0] bg-white p-1.5"
                />

                <div className="mt-2.5 flex items-center justify-center gap-2 flex-wrap">
                  <label className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#922B3E] px-3 py-1.5 text-[11px] font-medium text-white hover:bg-[#7A2232]">
                    <UploadSimple size={14} weight="bold" />
                    <span>{isBusy ? "Đang tải..." : "Tải ảnh QR riêng"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isBusy}
                      onChange={(e) => handleUploadCustomQr(idx, acc.id, e)}
                      className="hidden"
                    />
                  </label>

                  {acc.custom_qr_url && (
                    <button
                      type="button"
                      onClick={() => updateAccount(idx, { custom_qr_url: "" })}
                      className="inline-flex items-center gap-1 rounded-full border border-[#D8D0D2] bg-white px-3 py-1.5 text-[11px] font-medium text-[#6F6060]"
                    >
                      <Trash size={13} />
                      <span>Dùng VietQR tự động</span>
                    </button>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
