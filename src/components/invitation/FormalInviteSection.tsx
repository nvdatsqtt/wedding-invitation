"use client";

import { motion, useReducedMotion } from "motion/react";

interface FormalInviteSectionProps {
  guestName: string;
  brideName: string;
  groomName: string;
  ceremonyLabel: string;
}

/**
 * Phần 3: Lời mời trang trọng cá nhân hóa tên khách mời, loại buổi tiệc và bố cục chéo tên Chú rể - Cô dâu với dấu & lớn.
 */
export function FormalInviteSection({
  guestName,
  brideName,
  groomName,
  ceremonyLabel,
}: FormalInviteSectionProps) {
  const reduce = useReducedMotion();

  return (
    <section
      aria-label="Lời mời cá nhân hóa"
      className="px-5 pt-7 pb-6 text-center"
    >
      <p className="font-serif text-[14px] tracking-[0.2em] uppercase text-[#6F6060]">
        TRÂN TRỌNG KÍNH MỜI
      </p>

      <motion.p
        initial={reduce ? false : { opacity: 0, scale: 0.92 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6 }}
        className="mt-2 font-serif text-[33px] font-semibold leading-tight text-[#922B3E] break-words"
      >
        {guestName}
      </motion.p>

      <p className="mt-2.5 font-serif text-[14px] tracking-[0.14em] uppercase text-[#6F6060]">
        ĐẾN THAM DỰ TIỆC MỪNG {ceremonyLabel} CỦA
      </p>

      {/* Bố cục chéo 2 tên (Chú rể trên trái, Cô dâu dưới phải) với chữ & lớn và bó hoa mini ở chính giữa */}
      <div className="relative mx-auto mt-5 max-w-[330px] py-2">
        <p className="text-left pl-2 font-serif text-[32px] font-medium leading-none text-[#922B3E]">
          {groomName}
        </p>

        <div className="relative flex items-center justify-center my-1">
          <span
            aria-hidden="true"
            className="font-script text-[104px] leading-[0.85] text-[#6F6060]/85 select-none"
          >
            &amp;
          </span>
          <img
            src="/assets/stationery/bouquet-mini.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-[23%] bottom-0 w-[64px] h-auto select-none"
          />
        </div>

        <p className="text-right pr-2 font-serif text-[32px] font-medium leading-none text-[#922B3E]">
          {brideName}
        </p>
      </div>
    </section>
  );
}
