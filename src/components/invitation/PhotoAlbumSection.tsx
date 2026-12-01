"use client";

import { motion, useReducedMotion } from "motion/react";

interface PhotoAlbumSectionProps {
  album: [string, string, string, string, string, string, string];
  onSelectPhoto: (index: number) => void;
}

/**
 * Phần 7: Lưới Album 7 ảnh cưới theo bố cục 3-1-3 của mẫu thiep-cuoi-60 (3 dọc -> 1 ngang rộng -> 3 dọc).
 * Chạm vào bất kỳ ảnh nào để mở Lightbox vuốt phóng to toàn màn hình.
 */
export function PhotoAlbumSection({
  album,
  onSelectPhoto,
}: PhotoAlbumSectionProps) {
  const reduce = useReducedMotion();

  return (
    <section aria-label="Album ảnh cưới" className="px-2 py-4">
      <div className="space-y-2.5">
        {/* Hàng 1: 3 ảnh dọc viền hồng phấn 3px */}
        <div className="grid grid-cols-3 gap-2">
          {[0, 1, 2].map((idx) => (
            <motion.button
              key={`row1-${idx}`}
              type="button"
              onClick={() => onSelectPhoto(idx)}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: idx * 0.08 }}
              className="group relative aspect-[7/10] w-full overflow-hidden border-[3px] border-[#EFB8C8] bg-white focus:outline-none"
            >
              <img
                src={album[idx]}
                alt={`Khoảnh khắc cưới ${idx + 1}`}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </motion.button>
          ))}
        </div>

        {/* Hàng 2: 1 ảnh ngang toàn chiều rộng */}
        <motion.button
          type="button"
          onClick={() => onSelectPhoto(3)}
          initial={reduce ? false : { opacity: 0, scale: 0.98 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="group relative block aspect-[2/1] w-full overflow-hidden shadow-[0_3px_12px_rgba(53,48,47,0.28)] focus:outline-none"
        >
          <img
            src={album[3]}
            alt="Khoảnh khắc cưới nổi bật"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.02]"
          />
        </motion.button>

        {/* Hàng 3: 3 ảnh dọc cao hơn nhẹ */}
        <div className="grid grid-cols-3 gap-2">
          {[4, 5, 6].map((idx, pos) => (
            <motion.button
              key={`row3-${idx}`}
              type="button"
              onClick={() => onSelectPhoto(idx)}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: pos * 0.08 }}
              className="group relative aspect-[5/8] w-full overflow-hidden border-[3px] border-[#EFB8C8] bg-white focus:outline-none"
            >
              <img
                src={album[idx]}
                alt={`Khoảnh khắc cưới ${idx + 1}`}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
