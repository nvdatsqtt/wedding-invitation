"use client";

import { ChatCircleDots, X } from "@phosphor-icons/react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { WishEntry } from "@/types/wedding";

interface WishSheetModalProps {
  open: boolean;
  defaultName: string;
  onClose: () => void;
  onWishCreated: (wish: WishEntry) => void;
}

/**
 * Hộp thoại bottom-sheet cho phép khách mời gửi lời chúc mừng đám cưới trực tiếp lên luồng bong bóng nổi.
 */
export function WishSheetModal({
  open,
  defaultName,
  onClose,
  onWishCreated,
}: WishSheetModalProps) {
  const [senderName, setSenderName] = useState(
    defaultName !== "Quý Khách" ? defaultName : ""
  );
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!senderName.trim() || !content.trim()) {
      setError("Vui lòng nhập tên và lời chúc của bạn.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: senderName.trim(),
          content: content.trim(),
        }),
      });
      const data = (await res.json()) as { wish?: WishEntry; error?: string };
      if (!res.ok || !data.wish) {
        setError(data.error || "Không thể gửi lời chúc.");
        return;
      }
      onWishCreated(data.wish);
      setContent("");
      onClose();
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[65] flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[430px] rounded-t-[20px] sm:rounded-[18px] bg-white p-5 pb-7 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#922B3E]">
                <ChatCircleDots size={24} weight="duotone" />
                <h3 className="font-serif text-[22px] font-bold">Lời chúc</h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng hộp lời chúc"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F1F0EF] text-[#35302F]"
              >
                <X size={18} weight="bold" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-3">
              <div>
                <label
                  htmlFor="wish-name"
                  className="block text-[12px] font-medium text-[#35302F] mb-1"
                >
                  Tên của bạn
                </label>
                <input
                  id="wish-name"
                  type="text"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Ví dụ: Anh Nam / Hội bạn thân"
                  className="w-full rounded-[8px] border border-[#E0E0E0] px-3 py-2 text-[13px] text-[#35302F] focus:border-[#922B3E] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="wish-content"
                  className="block text-[12px] font-medium text-[#35302F] mb-1"
                >
                  Lời chúc của bạn
                </label>
                <textarea
                  id="wish-content"
                  rows={3}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Gửi lời chúc tốt đẹp nhất tới cô dâu và chú rể..."
                  className="w-full resize-none rounded-[8px] border border-[#E0E0E0] px-3 py-2 text-[13px] text-[#35302F] focus:border-[#922B3E] focus:outline-none"
                />
              </div>

              {error && (
                <p className="text-[12px] font-medium text-[#C53030]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-full bg-[#922B3E] py-2.5 text-[14px] font-semibold text-white shadow-sm transition active:scale-[0.98] hover:bg-[#7A2232] disabled:opacity-60"
              >
                {submitting ? "Đang gửi lời chúc..." : "Gửi Lời Chúc"}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
