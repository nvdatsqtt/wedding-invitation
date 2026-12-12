"use client";

interface ParentsInfoSectionProps {
  brideFather: string;
  brideMother: string;
  brideAddress?: string;
  groomFather: string;
  groomMother: string;
  groomAddress?: string;
}

/**
 * Phần 5: Thông tin phụ huynh hai bên Nhà Trai (trái) / Nhà Gái (phải) kèm địa chỉ gia đình và huy hiệu Song Hỷ (囍).
 */
export function ParentsInfoSection({
  brideFather,
  brideMother,
  brideAddress,
  groomFather,
  groomMother,
  groomAddress,
}: ParentsInfoSectionProps) {
  return (
    <section
      aria-label="Thông tin gia đình hai bên"
      className="relative px-4 pt-6 pb-8"
    >
      <div className="grid grid-cols-2 gap-3 text-center">
        <div>
          <h3 className="font-serif text-[20px] font-bold tracking-wider text-[#6F6060]">
            NHÀ TRAI
          </h3>
          <p className="mt-2 font-serif text-[13px] font-medium uppercase leading-snug text-[#6F6060]">
            {groomFather}
          </p>
          <p className="mt-1 font-serif text-[13px] font-medium uppercase leading-snug text-[#6F6060]">
            {groomMother}
          </p>
          {groomAddress?.trim() && (
            <p className="mt-1.5 whitespace-pre-line font-serif text-[12px] italic leading-snug text-[#6F6060]/90">
              {groomAddress}
            </p>
          )}
        </div>

        <div>
          <h3 className="font-serif text-[20px] font-bold tracking-wider text-[#6F6060]">
            NHÀ GÁI
          </h3>
          <p className="mt-2 font-serif text-[13px] font-medium uppercase leading-snug text-[#6F6060]">
            {brideFather}
          </p>
          <p className="mt-1 font-serif text-[13px] font-medium uppercase leading-snug text-[#6F6060]">
            {brideMother}
          </p>
          {brideAddress?.trim() && (
            <p className="mt-1.5 whitespace-pre-line font-serif text-[12px] italic leading-snug text-[#6F6060]/90">
              {brideAddress}
            </p>
          )}
        </div>
      </div>

      {/* Huy hiệu tròn chữ Song Hỷ đỏ nối xuống thẻ Lịch trình */}
      <div className="absolute left-1/2 -bottom-[17px] z-20 -translate-x-1/2 flex h-[34px] w-[34px] items-center justify-center rounded-full bg-[#C83443] text-white shadow-md ring-2 ring-[#F1F0EF]">
        <span className="text-[16px] font-bold leading-none select-none">
          囍
        </span>
      </div>
    </section>
  );
}
