"use client";

import { MusicNotes, UploadSimple } from "@phosphor-icons/react";
import { useMemo, useState } from "react";
import { buildWeddingCalendar } from "@/lib/calendar";
import { CEREMONY_OPTIONS, getCeremonyLabel } from "@/lib/ceremony";
import { CeremonyType, WeddingConfig } from "@/types/wedding";

interface TabCoupleFamilyProps {
  config: WeddingConfig;
  onChange: (next: WeddingConfig) => void;
}

/**
 * Tab 1 trong Admin: Quản lý thông tin cặp đôi, monogram dấu sáp, ngày cưới (kèm xem trước lịch),
 * gia đình hai bên, lời cảm ơn, nhạc nền MP3 và thẻ OG Zalo/Messenger.
 */
export function TabCoupleFamily({ config, onChange }: TabCoupleFamilyProps) {
  const [uploadingAudio, setUploadingAudio] = useState(false);
  const [audioMsg, setAudioMsg] = useState("");

  const calendarPreview = useMemo(
    () => buildWeddingCalendar(config.wedding_date),
    [config.wedding_date]
  );

  function patch<K extends keyof WeddingConfig>(key: K, value: WeddingConfig[K]) {
    onChange({ ...config, [key]: value });
  }

  async function handleAudioUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAudio(true);
    setAudioMsg("");
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "audio");
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setAudioMsg(data.error || "Không thể tải lên tệp nhạc.");
        return;
      }
      patch("music_url", data.url);
      setAudioMsg("Đã tải nhạc nền lên thành công! Nhớ bấm Lưu thay đổi.");
    } catch {
      setAudioMsg("Lỗi mạng khi tải nhạc nền.");
    } finally {
      setUploadingAudio(false);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-5">
      {/* Nhóm 1: Cô dâu, Chú rể & Monogram */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          1. Thông tin Cặp đôi &amp; Dấu sáp
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Tên Chú rể
            </label>
            <input
              type="text"
              value={config.groom_name}
              onChange={(e) => patch("groom_name", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Tên Cô dâu
            </label>
            <input
              type="text"
              value={config.bride_name}
              onChange={(e) => patch("bride_name", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Chữ dấu sáp trái
            </label>
            <input
              type="text"
              maxLength={3}
              value={config.monogram_left}
              onChange={(e) => patch("monogram_left", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px] text-center font-bold"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Chữ dấu sáp phải
            </label>
            <input
              type="text"
              maxLength={3}
              value={config.monogram_right}
              onChange={(e) => patch("monogram_right", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px] text-center font-bold"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Chữ ảnh Polaroid
            </label>
            <input
              type="text"
              value={config.polaroid_caption}
              onChange={(e) => patch("polaroid_caption", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
          </div>
        </div>

        <div className="pt-1">
          <label className="block text-[12px] font-medium text-[#35302F] mb-1">
            Loại buổi tiệc mặc định (Lời mời trên thiệp)
          </label>
          <select
            value={config.ceremony_type}
            onChange={(e) =>
              patch("ceremony_type", e.target.value as CeremonyType)
            }
            className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[14px]"
          >
            {CEREMONY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="mt-1 text-[11px] text-[#6F6060]">
            Hiển thị mặc định:{" "}
            <strong>
              Trân trọng kính mời Quý Khách đến tham dự tiệc mừng{" "}
              {getCeremonyLabel(config.ceremony_type)} của {config.groom_name}{" "}
              &amp; {config.bride_name}
            </strong>
          </p>
        </div>
      </section>

      {/* Nhóm 2: Ngày cưới & Xem trước lịch tự động */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          2. Ngày cưới &amp; Lịch tự động
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Ngày cưới (Dương lịch)
            </label>
            <input
              type="date"
              value={config.wedding_date}
              onChange={(e) => patch("wedding_date", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
            <p className="mt-1 text-[11px] text-[#6F6060]">
              Lịch trên thiệp tự động đánh dấu trái tim ngày{" "}
              <strong>{calendarPreview.heroDateLabel}</strong> ({calendarPreview.headerLabel}).
            </p>
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Ngày Âm lịch hiển thị
            </label>
            <input
              type="text"
              value={config.lunar_date_text}
              onChange={(e) => patch("lunar_date_text", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Câu thơ dọc bên trái
            </label>
            <input
              type="text"
              value={config.vertical_quote_left}
              onChange={(e) => patch("vertical_quote_left", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Câu thơ dọc bên phải
            </label>
            <input
              type="text"
              value={config.vertical_quote_right}
              onChange={(e) => patch("vertical_quote_right", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
            />
          </div>
        </div>
      </section>

      {/* Nhóm 3: Phụ huynh hai bên */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          3. Thông tin Gia đình hai bên
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-2 rounded-[10px] bg-[#FAF7F8] p-3">
            <p className="text-[12px] font-bold text-[#6F6060]">NHÀ TRAI</p>
            <input
              type="text"
              placeholder="Tên Bố Chú rể"
              value={config.groom_father}
              onChange={(e) => patch("groom_father", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px]"
            />
            <input
              type="text"
              placeholder="Tên Mẹ Chú rể"
              value={config.groom_mother}
              onChange={(e) => patch("groom_mother", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px]"
            />
            <textarea
              rows={2}
              placeholder="Địa chỉ gia đình Nhà Trai (nhấn Enter để xuống dòng)"
              value={config.groom_address}
              onChange={(e) => patch("groom_address", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px] resize-y"
            />
          </div>

          <div className="space-y-2 rounded-[10px] bg-[#FAF7F8] p-3">
            <p className="text-[12px] font-bold text-[#6F6060]">NHÀ GÁI</p>
            <input
              type="text"
              placeholder="Tên Bố Cô dâu"
              value={config.bride_father}
              onChange={(e) => patch("bride_father", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px]"
            />
            <input
              type="text"
              placeholder="Tên Mẹ Cô dâu"
              value={config.bride_mother}
              onChange={(e) => patch("bride_mother", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px]"
            />
            <textarea
              rows={2}
              placeholder="Địa chỉ gia đình Nhà Gái (nhấn Enter để xuống dòng)"
              value={config.bride_address}
              onChange={(e) => patch("bride_address", e.target.value)}
              className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px] resize-y"
            />
          </div>
        </div>
      </section>

      {/* Nhóm 4: Nhạc nền, Trải nghiệm mở thiệp & Lời cảm ơn */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          4. Nhạc nền, Hiệu ứng &amp; Lời cảm ơn
        </h2>

        <div className="flex flex-col sm:flex-row gap-3">
          <label className="flex items-center gap-2 rounded-[10px] border border-[#E7E1E3] px-3 py-2.5 text-[13px] cursor-pointer flex-1">
            <input
              type="checkbox"
              checked={config.enable_welcome_gate}
              onChange={(e) => patch("enable_welcome_gate", e.target.checked)}
              className="accent-[#922B3E] h-4 w-4"
            />
            <span>Hiện màn hình chào phong bì trước khi mở nhạc</span>
          </label>

          <label className="flex items-center gap-2 rounded-[10px] border border-[#E7E1E3] px-3 py-2.5 text-[13px] cursor-pointer flex-1">
            <input
              type="checkbox"
              checked={config.enable_auto_scroll}
              onChange={(e) => patch("enable_auto_scroll", e.target.checked)}
              className="accent-[#922B3E] h-4 w-4"
            />
            <span>Tự động cuộn nhẹ (dừng ngay khi khách chạm)</span>
          </label>
        </div>

        <div className="rounded-[10px] bg-[#FAF7F8] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-[#35302F]">
              <MusicNotes size={18} className="text-[#922B3E]" />
              Nhạc nền (MP3)
            </span>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#922B3E] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#7A2232]">
              <UploadSimple size={15} weight="bold" />
              <span>{uploadingAudio ? "Đang tải lên..." : "Tải lên MP3"}</span>
              <input
                type="file"
                accept="audio/mpeg,audio/mp3"
                disabled={uploadingAudio}
                onChange={handleAudioUpload}
                className="hidden"
              />
            </label>
          </div>
          <input
            type="text"
            value={config.music_url}
            onChange={(e) => patch("music_url", e.target.value)}
            placeholder="Hoặc dán URL file MP3 (để trống sẽ phát giai điệu nhẹ mặc định)"
            className="w-full rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px]"
          />
          {audioMsg && (
            <p className="text-[12px] font-medium text-[#922B3E]">{audioMsg}</p>
          )}
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#35302F] mb-1">
            Lời mời cuối thẻ lịch trình
          </label>
          <input
            type="text"
            value={config.hospitality_note}
            onChange={(e) => patch("hospitality_note", e.target.value)}
            className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#35302F] mb-1">
            Lời dẫn trên form RSVP
          </label>
          <input
            type="text"
            value={config.rsvp_intro}
            onChange={(e) => patch("rsvp_intro", e.target.value)}
            className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
          />
        </div>

        <div>
          <label className="block text-[12px] font-medium text-[#35302F] mb-1">
            Nội dung Lời Cảm Ơn (Cuối trang)
          </label>
          <textarea
            rows={3}
            value={config.thank_you_body}
            onChange={(e) => patch("thank_you_body", e.target.value)}
            className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
          />
        </div>
      </section>

      {/* Nhóm 5: Cấu hình chia sẻ Zalo / Messenger */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          5. Hiển thị khi gửi link qua Zalo / Messenger (OG Meta)
        </h2>
        <div>
          <label className="block text-[12px] font-medium text-[#35302F] mb-1">
            Mẫu tiêu đề (hỗ trợ {"{guest}"}, {"{groom}"}, {"{bride}"})
          </label>
          <input
            type="text"
            value={config.og_title_template}
            onChange={(e) => patch("og_title_template", e.target.value)}
            className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
          />
        </div>
        <div>
          <label className="block text-[12px] font-medium text-[#35302F] mb-1">
            Mô tả ngắn
          </label>
          <input
            type="text"
            value={config.og_description}
            onChange={(e) => patch("og_description", e.target.value)}
            className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
          />
        </div>
      </section>
    </div>
  );
}
