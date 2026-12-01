"use client";

import {
  ArrowDown,
  ArrowSquareOut,
  ArrowUp,
  MapPin,
  Plus,
  Trash,
} from "@phosphor-icons/react";
import { useState } from "react";
import {
  createNewWeddingEvent,
  EVENT_PRESETS,
  EventPresetKey,
  MAX_WEDDING_EVENTS,
  MIN_WEDDING_EVENTS,
  removeWeddingEvent,
  reorderWeddingEvents,
} from "@/lib/events";
import { WeddingEvent } from "@/types/wedding";

interface TabEventsProps {
  events: WeddingEvent[];
  defaultDateLabel: string;
  defaultLunarLabel: string;
  onChange: (next: WeddingEvent[]) => void;
}

/**
 * Tab 2 trong Admin: Quản lý lịch trình linh hoạt — cho phép thêm mới (theo mẫu gợi ý hoặc tùy chỉnh),
 * thay đổi thứ tự Lên/Xuống, bật/tắt hiển thị và xóa sự kiện với xác nhận 2 chạm.
 */
export function TabEvents({
  events,
  defaultDateLabel,
  defaultLunarLabel,
  onChange,
}: TabEventsProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const canAddMore = events.length < MAX_WEDDING_EVENTS;
  const canDelete = events.length > MIN_WEDDING_EVENTS;

  function updateEvent(index: number, patch: Partial<WeddingEvent>) {
    const next = events.map((ev, i) => (i === index ? { ...ev, ...patch } : ev));
    onChange(next);
  }

  function handleAddEvent(preset: EventPresetKey) {
    if (!canAddMore) return;
    const created = createNewWeddingEvent({
      existingCount: events.length,
      defaultDateLabel,
      defaultLunarLabel,
      preset,
    });
    onChange([...events, created]);
    setConfirmDeleteId(null);
  }

  function handleMove(index: number, direction: -1 | 1) {
    onChange(reorderWeddingEvents(events, index, index + direction));
    setConfirmDeleteId(null);
  }

  function handleConfirmDelete(index: number) {
    onChange(removeWeddingEvent(events, index));
    setConfirmDeleteId(null);
  }

  return (
    <div className="space-y-4">
      {/* Thanh điều khiển thêm sự kiện & gợi ý mẫu */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[15px] font-bold text-[#922B3E]">
              Danh sách Lịch trình ({events.length}/{MAX_WEDDING_EVENTS} sự kiện)
            </h2>
            <p className="text-[12px] text-[#6F6060]">
              Thêm hoặc bớt các buổi lễ (cơm thân mật, hôn lễ, báo hỷ...). Nhớ bấm{" "}
              <strong>Lưu thay đổi</strong> sau khi chỉnh sửa.
            </p>
          </div>

          <button
            type="button"
            disabled={!canAddMore}
            onClick={() => handleAddEvent("custom")}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#922B3E] px-4 py-2 text-[12px] font-semibold text-white shadow-xs transition active:scale-[0.97] hover:bg-[#7A2232] disabled:opacity-45"
          >
            <Plus size={15} weight="bold" />
            <span>Thêm sự kiện</span>
          </button>
        </div>

        {/* Hàng nút thêm nhanh theo mẫu phổ biến */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-[11px] font-medium text-[#6F6060] mr-1">
            Thêm nhanh:
          </span>
          {EVENT_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              disabled={!canAddMore}
              onClick={() => handleAddEvent(preset.key)}
              className="inline-flex items-center gap-1 rounded-full border border-[#EFB8C8] bg-[#FDF2F5] px-3 py-1 text-[11px] font-medium text-[#922B3E] transition hover:bg-[#FCE6EE] disabled:opacity-45"
            >
              <Plus size={12} weight="bold" />
              <span>{preset.buttonLabel}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Thẻ chi tiết từng sự kiện */}
      {events.map((ev, index) => {
        const isConfirming = confirmDeleteId === ev.id;

        return (
          <section
            key={ev.id}
            className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1ECEE] pb-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#FDF2F5] text-[12px] font-bold text-[#922B3E]">
                  {index + 1}
                </span>
                <h3 className="truncate text-[14px] font-bold text-[#922B3E]">
                  {ev.title || "Sự kiện chưa đặt tên"}
                </h3>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <label className="inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer mr-1">
                  <input
                    type="checkbox"
                    checked={ev.enabled}
                    onChange={(e) =>
                      updateEvent(index, { enabled: e.target.checked })
                    }
                    className="accent-[#922B3E] h-4 w-4"
                  />
                  <span>Hiển thị</span>
                </label>

                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => handleMove(index, -1)}
                  title="Đưa lên trên"
                  aria-label={`Đưa sự kiện ${index + 1} lên trên`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E0DADB] bg-[#FAF7F8] text-[#35302F] hover:bg-[#EFEAEB] disabled:opacity-35"
                >
                  <ArrowUp size={14} weight="bold" />
                </button>

                <button
                  type="button"
                  disabled={index === events.length - 1}
                  onClick={() => handleMove(index, 1)}
                  title="Đưa xuống dưới"
                  aria-label={`Đưa sự kiện ${index + 1} xuống dưới`}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E0DADB] bg-[#FAF7F8] text-[#35302F] hover:bg-[#EFEAEB] disabled:opacity-35"
                >
                  <ArrowDown size={14} weight="bold" />
                </button>

                {isConfirming ? (
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleConfirmDelete(index)}
                      className="rounded-full bg-red-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-red-700"
                    >
                      Xác nhận xóa
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="rounded-full border border-[#D8D0D2] px-2.5 py-1 text-[11px] font-medium text-[#6F6060]"
                    >
                      Hủy
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!canDelete}
                    onClick={() => setConfirmDeleteId(ev.id)}
                    title={
                      canDelete
                        ? "Xóa sự kiện này"
                        : "Cần giữ lại tối thiểu 1 sự kiện (có thể bỏ tick Hiển thị nếu muốn ẩn)"
                    }
                    aria-label={`Xóa sự kiện ${index + 1}`}
                    className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E0DADB] bg-[#FAF7F8] text-[#6F6060] hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-35"
                  >
                    <Trash size={14} weight="bold" />
                  </button>
                )}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                Tiêu đề buổi lễ
              </label>
              <input
                type="text"
                value={ev.title}
                onChange={(e) => updateEvent(index, { title: e.target.value })}
                placeholder="VD: TIỆC BÁO HỶ TẠI NHA TRANG"
                className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Giờ &amp; Thứ (VD: 10 : 30 , THỨ TƯ)
                </label>
                <input
                  type="text"
                  value={ev.time_label}
                  onChange={(e) =>
                    updateEvent(index, { time_label: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Ngày hiển thị (VD: 28 . 05 . 2026)
                </label>
                <input
                  type="text"
                  value={ev.date_label}
                  onChange={(e) =>
                    updateEvent(index, { date_label: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                Ngày Âm lịch
              </label>
              <input
                type="text"
                value={ev.lunar_label}
                onChange={(e) =>
                  updateEvent(index, { lunar_label: e.target.value })
                }
                placeholder="VD: Tức Ngày 20 Tháng 03 Năm Bính Ngọ"
                className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Tên địa điểm (VD: TẠI TƯ GIA NHÀ GÁI)
                </label>
                <input
                  type="text"
                  value={ev.venue_title}
                  onChange={(e) =>
                    updateEvent(index, { venue_title: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-medium text-[#35302F] mb-1">
                  Địa chỉ chi tiết
                </label>
                <input
                  type="text"
                  value={ev.venue_address}
                  onChange={(e) =>
                    updateEvent(index, { venue_address: e.target.value })
                  }
                  className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[14px]"
                />
              </div>
            </div>

            <div>
              <label className="flex items-center gap-1 text-[12px] font-medium text-[#35302F] mb-1">
                <MapPin size={14} className="text-[#922B3E]" />
                <span>Link Google Maps (nút XEM CHỈ ĐƯỜNG)</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={ev.map_url}
                  onChange={(e) =>
                    updateEvent(index, { map_url: e.target.value })
                  }
                  placeholder="https://maps.app.goo.gl/..."
                  className="flex-1 rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
                />
                {ev.map_url && (
                  <a
                    href={ev.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-[8px] border border-[#D8D0D2] px-3 text-[12px] font-medium text-[#35302F] hover:bg-[#F7F5F6]"
                  >
                    <span>Thử</span>
                    <ArrowSquareOut size={14} />
                  </a>
                )}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
