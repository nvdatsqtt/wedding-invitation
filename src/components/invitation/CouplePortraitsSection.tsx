"use client";

import { Heart } from "@phosphor-icons/react";
import { motion, useReducedMotion } from "motion/react";

interface CouplePortraitsSectionProps {
  bridePortrait: string;
  groomPortrait: string;
  brideName: string;
  groomName: string;
  quoteLeft: string;
  quoteRight: string;
}

/**
 * Phần 4: Chân dung dọc Chú rể (trái) & Cô dâu (phải) đặt trên dải hồng phấn cùng 2 câu trích dẫn xoay dọc ở giữa.
 */
export function CouplePortraitsSection({
  bridePortrait,
  groomPortrait,
  brideName,
  groomName,
  quoteLeft,
  quoteRight,
}: CouplePortraitsSectionProps) {
  const reduce = useReducedMotion();

  return (
    <section
      aria-label="Chân dung cô dâu và chú rể"
      className="relative py-4 overflow-hidden"
    >
      {/* Dải màu hồng phấn chạy ngang phía sau */}
      <div className="relative flex items-center justify-between">
        <div
          aria-hidden="true"
          className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[186px] bg-[#EFB8C8]"
        />

        {/* Ảnh chân dung Chú rể bên trái (đồng bộ cột Nhà Trai) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 w-[37%] aspect-[1/2.05] shadow-[0_4px_14px_rgba(53,48,47,0.32)] overflow-hidden"
        >
          <img
            src={groomPortrait}
            alt={`Chú rể ${groomName}`}
            className="h-full w-full object-cover"
          />
        </motion.div>

        {/* Khoảng giữa: 2 câu thơ dọc màu trắng + cụm 3 trái tim */}
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-1 py-2">
          <div className="flex items-center justify-center gap-4">
            <p
              className="font-serif text-[13px] font-medium text-white tracking-wide whitespace-nowrap"
              style={{ writingMode: "vertical-rl" }}
            >
              {quoteLeft}
            </p>
            <div className="flex flex-col items-center gap-1.5 text-[#922B3E]/80">
              <Heart size={10} weight="fill" />
              <Heart size={13} weight="fill" />
              <Heart size={10} weight="fill" />
            </div>
            <p
              className="font-serif text-[13px] font-medium text-white tracking-wide whitespace-nowrap"
              style={{ writingMode: "vertical-rl" }}
            >
              {quoteRight}
            </p>
          </div>
        </div>

        {/* Ảnh chân dung Cô dâu bên phải (đồng bộ cột Nhà Gái) */}
        <motion.div
          initial={reduce ? false : { opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.7 }}
          className="relative z-10 w-[35%] aspect-[1/2.15] shadow-[0_4px_14px_rgba(53,48,47,0.32)] overflow-hidden"
        >
          <img
            src={bridePortrait}
            alt={`Cô dâu ${brideName}`}
            className="h-full w-full object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
