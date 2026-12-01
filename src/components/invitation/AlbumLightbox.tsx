"use client";

import { CaretLeft, CaretRight, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef } from "react";

interface AlbumLightboxProps {
  images: string[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (nextIndex: number) => void;
}

/**
 * Lightbox toàn màn hình cho phép khách mời chạm phóng to và vuốt ngang qua lại 7 ảnh trong album cưới.
 */
export function AlbumLightbox({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
}: AlbumLightboxProps) {
  const touchStartX = useRef<number | null>(null);

  const goPrev = useCallback(() => {
    if (activeIndex === null) return;
    onChangeIndex((activeIndex - 1 + images.length) % images.length);
  }, [activeIndex, images.length, onChangeIndex]);

  const goNext = useCallback(() => {
    if (activeIndex === null) return;
    onChangeIndex((activeIndex + 1) % images.length);
  }, [activeIndex, images.length, onChangeIndex]);

  useEffect(() => {
    if (activeIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, goNext, goPrev, onClose]);

  return (
    <AnimatePresence>
      {activeIndex !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black/90 px-3 py-6"
          onClick={onClose}
          onTouchStart={(e) => {
            touchStartX.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
            touchStartX.current = null;
            if (delta > 45) goPrev();
            if (delta < -45) goNext();
          }}
        >
          {/* Thanh trên: số thứ tự & nút đóng */}
          <div
            className="flex w-full max-w-[430px] items-center justify-between px-2 pb-3 text-white"
            onClick={(e) => e.stopPropagation()}
          >
            <span className="text-[13px] font-medium tracking-wider">
              {activeIndex + 1} / {images.length}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng xem ảnh"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X size={20} weight="bold" />
            </button>
          </div>

          {/* Ảnh đang phóng to */}
          <div
            className="relative flex max-h-[78dvh] w-full max-w-[430px] items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[activeIndex]}
              alt={`Ảnh cưới ${activeIndex + 1}`}
              className="max-h-[76dvh] w-auto max-w-full rounded-[6px] object-contain shadow-2xl"
            />

            <button
              type="button"
              onClick={goPrev}
              aria-label="Ảnh trước"
              className="absolute left-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs hover:bg-black/65"
            >
              <CaretLeft size={22} weight="bold" />
            </button>

            <button
              type="button"
              onClick={goNext}
              aria-label="Ảnh tiếp theo"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs hover:bg-black/65"
            >
              <CaretRight size={22} weight="bold" />
            </button>
          </div>

          <p className="mt-3 text-[12px] text-white/70">
            Vuốt trái/phải hoặc chạm mũi tên để xem tiếp
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
