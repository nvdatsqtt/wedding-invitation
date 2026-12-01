"use client";

import { MapPin } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { WeddingEvent } from "@/types/wedding";

interface ScheduleSectionProps {
  events: WeddingEvent[];
  hospitalityNote: string;
}

/**
 * Phần 6: Thẻ hồng phấn lớn hiển thị lịch trình các buổi tiệc, ngày âm/dương, địa điểm và nút mở Google Maps.
 */
export function ScheduleSection({
  events,
  hospitalityNote,
}: ScheduleSectionProps) {
  const reduce = useReducedMotion();
  const activeEvents = events.filter((ev) => ev.enabled);

  if (activeEvents.length === 0) {
    return null;
  }

  return (
    <section aria-label="Lịch trình hôn lễ" className="px-1.5 pt-0 pb-6">
      <div className="relative rounded-[14px] bg-[#EFB8C8] px-4 pt-9 pb-14 text-center shadow-sm overflow-hidden">
        <div className="space-y-7">
          {activeEvents.map((event, idx) => (
            <motion.div
              key={event.id}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6 }}
            >
              {idx > 0 && (
                <div className="mx-auto mb-7 h-[1px] w-[72%] bg-[#6F6060]/45" />
              )}

              <h3 className="font-serif text-[21px] font-bold tracking-wide uppercase text-white">
                {event.title}
              </h3>

              <p className="mt-2 font-serif text-[13px] tracking-[0.2em] uppercase text-[#6F6060]">
                VÀO HỒI
              </p>

              <p className="mt-1 font-serif text-[20px] font-medium text-white">
                {event.time_label}
              </p>

              <p className="mt-1 font-serif text-[34px] font-bold leading-none tracking-wide text-white">
                {event.date_label}
              </p>

              {event.lunar_label && (
                <p className="mt-1.5 font-serif text-[15px] text-[#6F6060]">
                  {event.lunar_label}
                </p>
              )}

              <p className="mt-4 font-serif text-[28px] font-bold leading-tight text-white">
                {event.venue_title}
              </p>

              {event.venue_address && (
                <p className="mt-1.5 mx-auto max-w-[300px] font-serif text-[16px] leading-snug text-[#6F6060]">
                  {event.venue_address}
                </p>
              )}

              {event.map_url && (
                <div className="mt-4">
                  <a
                    href={event.map_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="animate-pulse-cta inline-flex items-center gap-1.5 rounded-full border border-white bg-[#922B3E]/85 px-5 py-1.5 font-serif text-[13px] font-bold tracking-wider uppercase text-white shadow-xs transition hover:bg-[#922B3E]"
                  >
                    <MapPin size={15} weight="fill" />
                    <span>XEM CHỈ ĐƯỜNG</span>
                  </a>
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Lời mời cuối thẻ lịch trình */}
        <p className="relative z-10 mx-auto mt-8 max-w-[270px] font-serif text-[15px] italic leading-relaxed text-[#6F6060]">
          {hospitalityNote}
        </p>

        {/* Bó hoa pastel mini trang trí góc dưới trái */}
        <img
          src="/assets/stationery/bouquet-mini.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute -left-2 -bottom-2 w-[62px] h-auto rotate-[-12deg] opacity-85 select-none"
        />
      </div>
    </section>
  );
}
