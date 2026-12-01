"use client";

import {
  ChatTeardropText,
  Gift,
  Heart,
  List,
  MusicNotes,
  Pause,
  Play,
  Sparkle,
  X,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { WishEntry } from "@/types/wedding";

interface FloatingControlsProps {
  toolbarAvatar: string;
  wishes: WishEntry[];
  isPlayingMusic: boolean;
  showResumeScroll: boolean;
  likesCount: number;
  onToggleMusic: () => void;
  onResumeAutoScroll: () => void;
  onOpenWishModal: () => void;
  onFireHearts: () => void;
  onOpenGiftModal: () => void;
  onLike: () => void;
}

/**
 * Các nút điều khiển nổi quanh khung thiệp:
 * - Góc trên phải: Đĩa nhạc xoay bật/tắt âm thanh + nút Play tiếp tục tự cuộn.
 * - Góc dưới trái: Luồng bong bóng lời chúc bay lên nhẹ nhàng.
 * - Thanh công cụ dưới cùng có thể thu gọn/mở rộng: Gửi lời chúc, Bắn tim, Hộp quà QR, Thả tim.
 */
export function FloatingControls({
  toolbarAvatar,
  wishes,
  isPlayingMusic,
  showResumeScroll,
  likesCount,
  onToggleMusic,
  onResumeAutoScroll,
  onOpenWishModal,
  onFireHearts,
  onOpenGiftModal,
  onLike,
}: FloatingControlsProps) {
  const [toolbarOpen, setToolbarOpen] = useState(true);
  const [wishOffset, setWishOffset] = useState(0);

  // Luân phiên hiển thị tối đa 3 lời chúc nổi gọn gàng không che nội dung đọc
  useEffect(() => {
    if (wishes.length <= 2) return;
    const timer = setInterval(() => {
      setWishOffset((prev) => (prev + 1) % wishes.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [wishes.length]);

  const visibleWishes: WishEntry[] = [];
  if (wishes.length > 0) {
    const count = Math.min(2, wishes.length);
    for (let i = 0; i < count; i++) {
      const item = wishes[(wishOffset + i) % wishes.length];
      if (item) visibleWishes.push(item);
    }
  }

  return (
    <>
      {/* Góc trên phải trong phạm vi cột thiệp 430px */}
      <div className="pointer-events-none fixed top-0 left-1/2 z-40 flex w-full max-w-[430px] -translate-x-1/2 justify-end p-3">
        <div className="pointer-events-auto flex items-center gap-2">
          {showResumeScroll && (
            <button
              type="button"
              onClick={onResumeAutoScroll}
              aria-label="Tiếp tục tự động cuộn"
              title="Tiếp tục tự động cuộn"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-[#35302F]/55 text-white backdrop-blur-xs shadow-md transition hover:bg-[#35302F]/75"
            >
              <Play size={14} weight="fill" />
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={isPlayingMusic ? "Tắt nhạc nền" : "Bật nhạc nền"}
            title={isPlayingMusic ? "Tắt nhạc nền" : "Bật nhạc nền"}
            className={`relative flex h-9 w-9 items-center justify-center rounded-full border-2 border-white/90 bg-[#35302F]/70 text-white shadow-md backdrop-blur-xs ${
              isPlayingMusic ? "animate-spin-vinyl" : ""
            }`}
          >
            <MusicNotes size={17} weight="fill" />
            {!isPlayingMusic && (
              <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/35">
                <Pause size={12} weight="bold" />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Khu vực nổi phía dưới cột thiệp */}
      <div className="pointer-events-none fixed bottom-0 left-1/2 z-40 w-full max-w-[430px] -translate-x-1/2 px-3 pb-3">
        {/* Bong bóng lời chúc trôi ở góc dưới trái khi thanh công cụ đang mở */}
        {toolbarOpen && visibleWishes.length > 0 && (
          <div className="mb-2.5 flex flex-col items-start gap-1.5 max-w-[78%]">
            {visibleWishes.map((w) => (
              <div
                key={`${w.id}-${wishOffset}`}
                className="animate-blessing-pill rounded-[8px] bg-[#E17575]/80 px-2.5 py-1 text-[11px] leading-snug text-white shadow-xs backdrop-blur-[2px]"
              >
                <span className="font-semibold">{w.sender_name}: </span>
                <span>{w.content}</span>
              </div>
            ))}
          </div>
        )}

        {/* Thanh công cụ hành động dưới cùng */}
        <div className="pointer-events-auto flex items-center justify-between gap-2">
          {toolbarOpen ? (
            <div className="flex flex-1 items-center gap-1.5 rounded-full bg-[#35302F]/45 px-2 py-1.5 backdrop-blur-md shadow-lg">
              <button
                type="button"
                onClick={onOpenWishModal}
                className="flex min-w-0 flex-1 items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1.5 text-left text-[11px] font-medium text-white transition hover:bg-white/25"
              >
                <ChatTeardropText size={14} weight="fill" className="shrink-0" />
                <span className="truncate">Gửi lời chúc...</span>
              </button>

              <button
                type="button"
                onClick={onFireHearts}
                className="flex shrink-0 whitespace-nowrap items-center gap-1 rounded-full bg-[#E15B78] px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-xs transition active:scale-[0.95] hover:bg-[#C94865]"
              >
                <Sparkle size={13} weight="fill" />
                <span>Bắn tim</span>
              </button>

              <button
                type="button"
                onClick={onOpenGiftModal}
                aria-label="Mở hộp quà mừng cưới"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#C83443] text-white shadow-xs transition active:scale-[0.95]"
              >
                <Gift size={16} weight="fill" />
              </button>

              <button
                type="button"
                onClick={onLike}
                aria-label="Thả tim chúc mừng"
                className="relative flex h-8 shrink-0 items-center gap-1 rounded-full bg-white/18 px-2.5 text-white transition active:scale-[0.95]"
              >
                <Heart size={15} weight="fill" className="text-[#FF8DA1]" />
                <span className="text-[11px] font-semibold">{likesCount}</span>
              </button>
            </div>
          ) : (
            <div className="flex-1" />
          )}

          {/* Nút Avatar cặp đôi + X / Menu thu gọn thanh công cụ */}
          <button
            type="button"
            onClick={() => setToolbarOpen((prev) => !prev)}
            aria-label={
              toolbarOpen ? "Thu gọn thanh công cụ" : "Mở thanh công cụ"
            }
            className="flex items-center gap-1 rounded-full bg-white/90 p-1 pr-2 shadow-lg ring-1 ring-[#EFB8C8]"
          >
            <img
              src={toolbarAvatar}
              alt="Cô dâu chú rể"
              className="h-7 w-7 rounded-full object-cover"
            />
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#922B3E] text-white">
              {toolbarOpen ? (
                <X size={13} weight="bold" />
              ) : (
                <List size={13} weight="bold" />
              )}
            </span>
          </button>
        </div>
      </div>
    </>
  );
}
