"use client";

interface GiftTriggerSectionProps {
  onOpenGiftModal: () => void;
}

/**
 * Phần 9: Thẻ Gửi Quà Mừng kèm hộp quà trái tim 3D lắc nhẹ — chạm để mở Modal QR Mừng Cưới.
 */
export function GiftTriggerSection({
  onOpenGiftModal,
}: GiftTriggerSectionProps) {
  return (
    <section aria-label="Gửi quà mừng cưới" className="px-4 pt-10 pb-8">
      <button
        type="button"
        onClick={onOpenGiftModal}
        className="group relative mx-auto block w-[228px] rounded-[12px] bg-[#EFB8C8] pt-12 pb-4 text-center shadow-[0_6px_18px_rgba(146,43,62,0.16)] transition active:scale-[0.98]"
      >
        <img
          src="/assets/stationery/heart-gift-box.png"
          alt="Hộp quà yêu thương"
          className="animate-wobble-gift pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 w-[138px] h-auto select-none drop-shadow-md"
        />
        <span className="font-sans text-[19px] font-semibold text-white drop-shadow-xs">
          Gửi Quà Mừng
        </span>
      </button>
    </section>
  );
}
