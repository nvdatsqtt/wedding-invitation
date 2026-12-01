"use client";

import { EnvelopeSimpleOpen, Heart } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";

interface WelcomeEnvelopeGateProps {
  guestName: string;
  groomName: string;
  brideName: string;
  monogramLeft: string;
  monogramRight: string;
  dateLabel: string;
  onOpen: () => void;
}

/**
 * Màn hình chào phong bì hồng phấn hiển thị trước khi mở thiệp.
 * Chạm nút "Mở Thiệp" giúp trình duyệt di động (iOS Safari / Zalo) mở khóa phát nhạc nền mượt mà.
 */
export function WelcomeEnvelopeGate({
  guestName,
  groomName,
  brideName,
  monogramLeft,
  monogramRight,
  dateLabel,
  onOpen,
}: WelcomeEnvelopeGateProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.45, ease: "easeOut" }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#F0F2F5]/95 backdrop-blur-xs"
    >
      <div className="relative flex min-h-[100dvh] w-full max-w-[430px] flex-col items-center justify-center bg-[#F1F0EF] px-6 py-10 shadow-2xl">
        <p className="font-script text-[28px] text-[#922B3E] -rotate-3 mb-2">
          We got married
        </p>

        {/* Phong bì hồng phấn đóng kín kèm dấu sáp monogram */}
        <motion.div
          initial={reduce ? false : { y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="relative mt-2 mb-7 w-[270px] h-[196px] rounded-[10px] linen-envelope-surface shadow-[0_14px_34px_rgba(146,43,62,0.18)] border border-white/40 overflow-hidden"
        >
          {/* Nắp tam giác trên phong bì */}
          <div
            className="absolute inset-x-0 top-0 h-[118px] bg-[#E8A5B8]/95 border-b border-white/30"
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              boxShadow: "0 4px 12px rgba(111,96,96,0.18)",
            }}
          />
          {/* Đường gấp chéo thân dưới phong bì */}
          <div
            className="absolute inset-0 bg-white/10"
            style={{
              clipPath: "polygon(0 100%, 50% 48%, 100% 100%)",
            }}
          />

          {/* Dấu sáp hồng gắn 2 chữ cái đầu */}
          <div className="absolute left-1/2 top-[56%] -translate-x-1/2 -translate-y-1/2 flex h-[54px] w-[54px] items-center justify-center rounded-full bg-gradient-to-br from-[#F4A6BC] via-[#E58AA5] to-[#C86481] shadow-[0_4px_12px_rgba(146,43,62,0.35),inset_0_2px_4px_rgba(255,255,255,0.5)] ring-4 ring-[#F4B4C6]/45">
            <span className="font-script text-[20px] font-bold text-white tracking-tight">
              {monogramLeft}&amp;{monogramRight}
            </span>
          </div>
        </motion.div>

        <p className="font-serif text-[13px] tracking-[0.22em] uppercase text-[#6F6060]">
          Trân Trọng Kính Mời
        </p>

        <h2 className="mt-1.5 text-center font-serif text-[30px] font-semibold text-[#922B3E] leading-tight">
          {guestName}
        </h2>

        <div className="mt-4 flex items-center gap-2 text-[#6F6060] font-serif text-[15px]">
          <span>{groomName}</span>
          <Heart size={14} weight="fill" className="text-[#922B3E]" />
          <span>{brideName}</span>
        </div>
        <p className="mt-1 font-serif text-[15px] tracking-[0.16em] text-[#35302F]">
          {dateLabel}
        </p>

        <button
          type="button"
          onClick={onOpen}
          className="mt-7 inline-flex items-center gap-2.5 rounded-full bg-[#922B3E] px-7 py-3.5 text-[15px] font-medium text-white shadow-[0_10px_24px_rgba(146,43,62,0.28)] transition active:scale-[0.97] hover:bg-[#7D2333]"
        >
          <EnvelopeSimpleOpen size={20} weight="duotone" />
          <span>Mở Thiệp Cưới</span>
        </button>

        <p className="mt-3 text-[12px] text-[#6F6060]/80">
          Chạm để mở thiệp và bật nhạc nền
        </p>
      </div>
    </motion.div>
  );
}
