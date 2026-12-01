"use client";

import { ArrowSquareOut, MapPin } from "@phosphor-icons/react";
import { WeddingEvent } from "@/types/wedding";

interface TabEventsProps {
  events: WeddingEvent[];
  onChange: (next: WeddingEvent[]) => void;
}

/**
 * Tab 2 trong Admin: Chỉnh sửa lịch trình các buổi lễ, địa điểm và đường dẫn Google Maps.
 */
export function TabEvents({ events, onChange }: TabEventsProps) {
  function updateEvent(index: number, patch: Partial<WeddingEvent>) {
    const next = events.map((ev, i) => (i === index ? { ...ev, ...patch } : ev));
    onChange(next);
  }

  return (
    <div className="space-y-4">
      {events.map((ev, index) => (
        <section
          key={ev.id}
          className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[15px] font-bold text-[#922B3E]">
              Sự kiện {index + 1}: {ev.title || "Chưa đặt tên"}
            </h2>
            <label className="inline-flex items-center gap-1.5 text-[12px] font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={ev.enabled}
                onChange={(e) =>
                  updateEvent(index, { enabled: e.target.checked })
                }
                className="accent-[#922B3E] h-4 w-4"
              />
              <span>Hiển thị trên thiệp</span>
            </label>
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Tiêu đề buổi lễ
            </label>
            <input
              type="text"
              value={ev.title}
              onChange={(e) => updateEvent(index, { title: e.target.value })}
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
      ))}
    </div>
  );
}
