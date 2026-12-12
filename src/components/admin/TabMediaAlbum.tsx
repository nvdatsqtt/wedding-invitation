"use client";

import { ArrowLeft, ArrowRight, UploadSimple } from "@phosphor-icons/react";
import { useState } from "react";
import { compressImageOnClient } from "@/lib/image-compress";
import { WeddingMedia } from "@/types/wedding";

interface TabMediaAlbumProps {
  media: WeddingMedia;
  onChange: (next: WeddingMedia) => void;
}

type SingleMediaKey = Exclude<keyof WeddingMedia, "album">;

const FIXED_SLOTS: {
  key: SingleMediaKey;
  label: string;
  hint: string;
}[] = [
  { key: "envelopeLeft", label: "Ảnh Phong bì Trái", hint: "Tỉ lệ dọc 3:4" },
  { key: "envelopeRight", label: "Ảnh Phong bì Phải", hint: "Tỉ lệ dọc 3:4" },
  { key: "polaroid", label: "Ảnh khung Polaroid", hint: "Tỉ lệ dọc 3:4" },
  { key: "bridePortrait", label: "Chân dung Cô dâu", hint: "Tỉ lệ dọc 1:2" },
  { key: "groomPortrait", label: "Chân dung Chú rể", hint: "Tỉ lệ dọc 1:2" },
  { key: "thankYouBg", label: "Ảnh nền Lời Cảm Ơn", hint: "Tỉ lệ ngang 16:9" },
  { key: "toolbarAvatar", label: "Avatar thanh công cụ", hint: "Ảnh vuông" },
  {
    key: "ogImage",
    label: "Ảnh chia sẻ Zalo / FB",
    hint: "Tự căn khung 1200×630 (không cắt mặt)",
  },
];

/**
 * Tab 3 trong Admin: Thay thế từng vị trí ảnh cố định và sắp xếp bộ 7 ảnh Album.
 * Tự động nén ảnh trên trình duyệt trước khi upload để giảm dung lượng và tăng tốc tải trên điện thoại.
 */
export function TabMediaAlbum({ media, onChange }: TabMediaAlbumProps) {
  const [busySlot, setBusySlot] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState("");

  async function uploadCompressedImage(
    file: File,
    folder: string
  ): Promise<string> {
    const compressed = await compressImageOnClient(file, 1600, 0.85);
    const formData = new FormData();
    formData.append("file", compressed);
    formData.append("folder", folder);

    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: formData,
    });
    const data = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Không thể tải ảnh lên");
    }
    return data.url;
  }

  async function handleFixedUpload(
    key: SingleMediaKey,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusySlot(key);
    setStatusMsg("");
    try {
      const url = await uploadCompressedImage(file, "featured");
      onChange({ ...media, [key]: url });
      setStatusMsg("Đã tải ảnh mới! Nhớ bấm Lưu thay đổi ở thanh trên/dưới.");
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Upload thất bại");
    } finally {
      setBusySlot(null);
      e.target.value = "";
    }
  }

  async function handleAlbumUpload(
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];
    if (!file) return;
    const slotId = `album-${index}`;
    setBusySlot(slotId);
    setStatusMsg("");
    try {
      const url = await uploadCompressedImage(file, "album");
      const nextAlbum = [...media.album] as WeddingMedia["album"];
      nextAlbum[index] = url;
      onChange({ ...media, album: nextAlbum });
      setStatusMsg(`Đã thay Ảnh Album #${index + 1}! Nhớ bấm Lưu thay đổi.`);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : "Upload thất bại");
    } finally {
      setBusySlot(null);
      e.target.value = "";
    }
  }

  function swapAlbum(indexA: number, indexB: number) {
    if (indexB < 0 || indexB >= media.album.length) return;
    const nextAlbum = [...media.album] as WeddingMedia["album"];
    const temp = nextAlbum[indexA];
    nextAlbum[indexA] = nextAlbum[indexB];
    nextAlbum[indexB] = temp;
    onChange({ ...media, album: nextAlbum });
  }

  return (
    <div className="space-y-5">
      {statusMsg && (
        <div className="rounded-[10px] bg-[#FDF2F5] border border-[#EFB8C8] px-3.5 py-2.5 text-[13px] font-medium text-[#922B3E]">
          {statusMsg}
        </div>
      )}

      {/* Các vị trí ảnh cố định */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3]">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          1. Ảnh theo từng khu vực trên thiệp
        </h2>
        <p className="mt-0.5 text-[12px] text-[#6F6060]">
          Ảnh được tự động thu gọn kích thước khi tải lên để khách mở nhanh trên 4G.
        </p>

        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {FIXED_SLOTS.map((slot) => {
            const isBusy = busySlot === slot.key;
            return (
              <div
                key={slot.key}
                className="flex flex-col rounded-[10px] border border-[#E7E1E3] bg-[#FAF7F8] p-2.5"
              >
                <div
                  className={`${
                    slot.key === "ogImage"
                      ? "aspect-[1200/630] bg-[#EFEAEB]"
                      : "aspect-[3/4] bg-white"
                  } w-full overflow-hidden rounded-[6px] border border-[#EEE]`}
                >
                  <img
                    src={media[slot.key]}
                    alt={slot.label}
                    className={`h-full w-full ${
                      slot.key === "ogImage" ? "object-contain" : "object-cover"
                    }`}
                  />
                </div>
                <p className="mt-2 text-[12px] font-semibold text-[#35302F] leading-tight">
                  {slot.label}
                </p>
                <p className="text-[11px] text-[#6F6060] mb-2">{slot.hint}</p>

                <label className="mt-auto inline-flex cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-[#922B3E] py-1.5 text-[11px] font-medium text-white hover:bg-[#7A2232]">
                  <UploadSimple size={14} weight="bold" />
                  <span>{isBusy ? "Đang tải..." : "Thay ảnh"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isBusy}
                    onChange={(e) => handleFixedUpload(slot.key, e)}
                    className="hidden"
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>

      {/* Bộ 7 ảnh Album bố cục 3-1-3 */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3]">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          2. Bộ 7 Ảnh Album Cưới (Bố cục 3 - 1 - 3)
        </h2>
        <p className="mt-0.5 text-[12px] text-[#6F6060]">
          Ảnh #4 là ảnh ngang nổi bật ở hàng giữa; các ảnh còn lại hiển thị theo khung dọc.
        </p>

        <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
          {media.album.map((imgUrl, idx) => {
            const isBusy = busySlot === `album-${idx}`;
            const isWide = idx === 3;

            return (
              <div
                key={`slot-${idx}`}
                className={`flex flex-col rounded-[10px] border p-2.5 ${
                  isWide
                    ? "border-[#922B3E]/40 bg-[#FDF2F5]"
                    : "border-[#E7E1E3] bg-[#FAF7F8]"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-[#922B3E]">
                    Ảnh #{idx + 1} {isWide ? "(Ngang rộng)" : "(Dọc)"}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => swapAlbum(idx, idx - 1)}
                      aria-label="Đổi sang trái"
                      className="flex h-6 w-6 items-center justify-center rounded bg-white border border-[#DDD] disabled:opacity-35"
                    >
                      <ArrowLeft size={12} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === media.album.length - 1}
                      onClick={() => swapAlbum(idx, idx + 1)}
                      aria-label="Đổi sang phải"
                      className="flex h-6 w-6 items-center justify-center rounded bg-white border border-[#DDD] disabled:opacity-35"
                    >
                      <ArrowRight size={12} />
                    </button>
                  </div>
                </div>

                <div
                  className={`${
                    isWide ? "aspect-[16/10]" : "aspect-[3/4]"
                  } w-full overflow-hidden rounded-[6px] bg-white border border-[#EEE]`}
                >
                  <img
                    src={imgUrl}
                    alt={`Album #${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </div>

                <label className="mt-2 inline-flex cursor-pointer items-center justify-center gap-1 rounded-[8px] bg-[#922B3E] py-1.5 text-[11px] font-medium text-white hover:bg-[#7A2232]">
                  <UploadSimple size={14} weight="bold" />
                  <span>{isBusy ? "Đang tải..." : "Thay ảnh"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={isBusy}
                    onChange={(e) => handleAlbumUpload(idx, e)}
                    className="hidden"
                  />
                </label>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
