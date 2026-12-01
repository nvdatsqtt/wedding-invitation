"use client";

import { Heart } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";
import { WeddingCalendarData } from "@/lib/calendar";

interface CalendarPolaroidSectionProps {
  polaroidImage: string;
  polaroidCaption: string;
  calendar: WeddingCalendarData;
}

/**
 * Phần 2: Khối hồng phấn chứa ảnh Polaroid "My Love" bên trái và Lịch tháng tự động đánh dấu ngày cưới bên phải.
 */
export function CalendarPolaroidSection({
  polaroidImage,
  polaroidCaption,
  calendar,
}: CalendarPolaroidSectionProps) {
  const reduce = useReducedMotion();

  return (
    <section
      aria-label="Lịch ngày cưới"
      className="px-0 py-3"
    >
      <div className="relative flex items-center justify-between gap-2 bg-[#EFB8C8] px-3 py-4 shadow-xs">
        {/* Cột trái: Khung ảnh Polaroid nghiêng nhẹ */}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: -18, rotate: -2 }}
          whileInView={{ opacity: 1, x: 0, rotate: -2 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="w-[41%] shrink-0 bg-[#EEEEEE] p-2 pb-3 shadow-[0_6px_16px_rgba(53,48,47,0.18)]"
        >
          <div className="aspect-[2/2.8] w-full overflow-hidden bg-white">
            <img
              src={polaroidImage}
              alt={polaroidCaption}
              className="h-full w-full object-cover"
            />
          </div>
          <p className="mt-2 text-center font-script text-[22px] font-medium leading-none text-[#922B3E]">
            {polaroidCaption}
          </p>
        </motion.div>

        {/* Cột phải: Lịch tháng tự sinh */}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: 18 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="flex-1 pl-1 pr-1"
        >
          <p className="text-right font-serif text-[17px] font-semibold text-[#922B3E] mb-2 pr-1">
            {calendar.headerLabel}
          </p>

          {/* Hàng tên các thứ trong tuần */}
          <div className="grid grid-cols-7 gap-y-1.5 text-center mb-1.5">
            {calendar.weekdays.map((dayName) => (
              <span
                key={dayName}
                className="font-serif text-[11px] font-bold text-[#922B3E]"
              >
                {dayName}
              </span>
            ))}
          </div>

          {/* Lưới các ngày trong tháng */}
          <div className="grid grid-cols-7 gap-y-2 text-center">
            {calendar.cells.map((cell, idx) => (
              <div
                key={idx}
                className="relative flex h-6 items-center justify-center"
              >
                {cell.day !== null && (
                  <>
                    {cell.isWeddingDay && (
                      <Heart
                        size={26}
                        weight="fill"
                        aria-hidden="true"
                        className="absolute text-[#C93B52] drop-shadow-xs"
                      />
                    )}
                    <span
                      className={`relative z-10 font-serif text-[12px] ${
                        cell.isWeddingDay
                          ? "font-bold text-white"
                          : "font-medium text-white"
                      }`}
                    >
                      {cell.day}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
