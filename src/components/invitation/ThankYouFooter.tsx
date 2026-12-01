"use client";

interface ThankYouFooterProps {
  backgroundUrl: string;
  title: string;
  body: string;
}

/**
 * Phần 10: Chân trang "Lời Cảm Ơn" với ảnh nền cặp đôi làm mờ dần ở phía trên hòa vào nền giấy #F1F0EF.
 */
export function ThankYouFooter({
  backgroundUrl,
  title,
  body,
}: ThankYouFooterProps) {
  return (
    <footer
      aria-label="Lời cảm ơn"
      className="relative mt-4 min-h-[240px] overflow-hidden px-6 pt-12 pb-24 text-center"
    >
      {/* Ảnh nền cặp đôi làm mờ nhạt phía sau chữ */}
      <img
        src={backgroundUrl}
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 select-none"
      />
      {/* Lớp chuyển sắc hòa mịn đỉnh ảnh vào nền #F1F0EF */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#F1F0EF] via-[#F1F0EF]/75 to-[#F1F0EF]/55"
      />

      <div className="relative z-10">
        <h2 className="font-serif text-[23px] font-semibold text-[#333333]">
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-[330px] font-serif text-[15px] font-medium leading-relaxed text-[#333333]">
          {body}
        </p>
      </div>
    </footer>
  );
}
