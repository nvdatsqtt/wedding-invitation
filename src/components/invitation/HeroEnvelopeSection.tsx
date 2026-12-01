"use client";

import { motion, useReducedMotion } from "motion/react";
import { WeddingConfig } from "@/types/wedding";

interface HeroEnvelopeSectionProps {
  config: WeddingConfig;
  heroDateLabel: string;
}

/**
 * Phần 1: Hero Phong bì ảnh hồng phấn — tái hiện bố cục đặc trưng của mẫu thiep-cuoi-60.
 * Gồm chữ "We got married", phong bì mở với 2 ảnh nghiêng + thiệp nhỏ, dấu sáp monogram, hoa màu nước, tên cặp đôi và ngày cưới.
 */
export function HeroEnvelopeSection({
  config,
  heroDateLabel,
}: HeroEnvelopeSectionProps) {
  const reduce = useReducedMotion();

  return (
    <section
      aria-label="Mở đầu thiệp cưới"
      className="relative flex flex-col items-center pt-5 pb-6 px-4 overflow-hidden"
    >
      {/* Dòng chữ viết tay nghiêng phía trên cùng */}
      <motion.p
        initial={reduce ? false : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
        className="font-script text-[30px] text-[#922B3E] -rotate-[8deg] self-start ml-7 mb-7 select-none"
      >
        We got married
      </motion.p>

      {/* Cụm phong bì nhiều lớp ở trung tâm */}
      <div className="relative mt-4 w-[310px] h-[332px] flex items-end justify-center">
        {/* Cành hoa cẩm chướng màu nước bên trái phong bì */}
        <motion.img
          src="/assets/stationery/carnation-sprig.png"
          alt=""
          aria-hidden="true"
          initial={reduce ? false : { opacity: 0, y: 24, rotate: -14 }}
          animate={{ opacity: 1, y: 0, rotate: -14 }}
          transition={{ duration: 1.0, delay: 0.45 }}
          className="pointer-events-none absolute -left-3 bottom-4 z-10 w-[86px] h-auto select-none drop-shadow-xs"
        />

        {/* Mặt lưng phong bì hồng phấn linen */}
        <motion.div
          initial={reduce ? false : { opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9 }}
          className="relative w-[274px] h-[270px]"
        >
          {/* Nắp tam giác mở hướng lên trên */}
          <div
            className="absolute inset-x-0 -top-[58px] h-[88px] linen-envelope-surface brightness-95"
            style={{
              clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
            }}
          />

          {/* Lòng phong bì tối nhẹ tạo chiều sâu cho ảnh và thiệp bên trong */}
          <div className="absolute inset-0 rounded-b-[10px] bg-[#D995AA] shadow-inner" />

          {/* Thiệp nhỏ màu kem nhô lên ở giữa phong bì */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 38 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.35 }}
            className="absolute left-1/2 -top-[42px] -translate-x-1/2 w-[124px] h-[155px] rotate-[3deg] rounded-[4px] bg-[#FAF6EF] border border-[#E6DCD0] shadow-md px-2.5 pt-3 text-center z-10"
          >
            <p className="font-script text-[12px] text-[#922B3E] leading-tight">
              We&apos;re getting married!
            </p>
            <p className="mt-1 font-serif text-[8px] tracking-[0.16em] uppercase text-[#6F6060]">
              Celebrate With Us
            </p>
            <div className="mx-auto my-1.5 h-[1px] w-10 bg-[#EFB8C8]" />
            <p className="font-serif text-[8px] tracking-[0.14em] uppercase text-[#922B3E]">
              Our Special Day
            </p>
          </motion.div>

          {/* Ảnh cưới trái nghiêng -11 độ */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 40, rotate: -11 }}
            animate={{ opacity: 1, y: 0, rotate: -11 }}
            transition={{ duration: 0.95, delay: 0.55 }}
            className="absolute -left-2 -top-[22px] z-20 w-[128px] h-[168px] bg-white p-[5px] shadow-[0_8px_18px_rgba(53,48,47,0.22)] rounded-[2px]"
          >
            <img
              src={config.media.envelopeLeft}
              alt={`${config.groom_name} & ${config.bride_name}`}
              className="h-full w-full object-cover"
            />
          </motion.div>

          {/* Ảnh cưới phải nghiêng +13.5 độ */}
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 40, rotate: 13.5 }}
            animate={{ opacity: 1, y: 0, rotate: 13.5 }}
            transition={{ duration: 0.95, delay: 0.45 }}
            className="absolute -right-2 -top-[20px] z-20 w-[128px] h-[168px] bg-white p-[5px] shadow-[0_8px_18px_rgba(53,48,47,0.22)] rounded-[2px]"
          >
            <img
              src={config.media.envelopeRight}
              alt={`${config.bride_name} & ${config.groom_name}`}
              className="h-full w-full object-cover"
            />
          </motion.div>

          {/* Túi trước phong bì hồng phấn linen với đường cắt chữ V */}
          <div className="absolute inset-0 z-30 overflow-hidden rounded-b-[10px]">
            {/* Hai cánh chéo 2 bên */}
            <div
              className="absolute inset-0 linen-envelope-surface"
              style={{
                clipPath: "polygon(0 30%, 50% 56%, 100% 30%, 100% 100%, 0 100%)",
                boxShadow: "inset 0 2px 10px rgba(146,43,62,0.12)",
              }}
            />
            {/* Nắp dưới hình thang nhẹ tạo khối 3D */}
            <div
              className="absolute inset-x-0 bottom-0 h-[126px] bg-white/12 border-t border-white/25"
              style={{
                clipPath: "polygon(0 100%, 42% 0, 58% 0, 100% 100%)",
              }}
            />
          </div>

          {/* Dấu sáp hồng monogram lồng 2 chữ cái */}
          <div className="absolute left-1/2 top-[59%] z-40 -translate-x-1/2 -translate-y-1/2 flex h-[52px] w-[52px] items-center justify-center rounded-full bg-gradient-to-br from-[#F6AEBF] via-[#E68DA6] to-[#C86582] shadow-[0_4px_14px_rgba(111,96,96,0.34),inset_0_2px_4px_rgba(255,255,255,0.55)] ring-4 ring-[#F3B7C8]/50">
            <span className="font-script text-[18px] font-bold text-white tracking-tight">
              {config.monogram_left}
              {config.monogram_right}
            </span>
          </div>

          {/* Bó hoa mini góc phải dưới phong bì */}
          <img
            src="/assets/stationery/bouquet-mini.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -bottom-4 z-40 w-[86px] h-auto rotate-[10deg] select-none drop-shadow-sm"
          />
        </motion.div>
      </div>

      {/* Tên cặp đôi viết tay đỏ rượu & ngày cưới */}
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.65 }}
        className="mt-7 text-center"
      >
        <h1 className="font-script text-[37px] leading-[1.2] text-[#922B3E] pb-1">
          {config.groom_name} &amp; {config.bride_name}
        </h1>
        <p className="mt-1 font-serif text-[20px] font-medium tracking-[0.18em] text-[#35302F]">
          {heroDateLabel}
        </p>
      </motion.div>
    </section>
  );
}
