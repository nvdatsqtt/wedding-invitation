"use client";

import { CheckCircle } from "@phosphor-icons/react";
import { useState } from "react";
import { GuestSide } from "@/types/wedding";

interface RsvpSectionProps {
  introText: string;
  initialGuestName: string;
  defaultGuestSide?: GuestSide;
}

/**
 * Phần 8: Khối nền hồng phấn với thẻ trắng nổi cho Form xác nhận tham dự (RSVP) mở rộng.
 */
export function RsvpSection({
  introText,
  initialGuestName,
  defaultGuestSide = "both",
}: RsvpSectionProps) {
  const defaultName =
    initialGuestName !== "Quý Khách" ? initialGuestName : "";

  const [guestName, setGuestName] = useState(defaultName);
  const [attending, setAttending] = useState(true);
  const [guestCount, setGuestCount] = useState(1);
  const [guestSide, setGuestSide] = useState<GuestSide>(defaultGuestSide);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!guestName.trim()) {
      setError("Vui lòng nhập họ và tên của bạn.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          guest_name: guestName.trim(),
          attending,
          guest_count: attending ? guestCount : 1,
          guest_side: guestSide,
          message: message.trim(),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error || "Không thể gửi xác nhận. Vui lòng thử lại.");
        return;
      }
      setSubmitted(true);
    } catch {
      setError("Lỗi kết nối mạng. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section aria-label="Xác nhận tham dự" className="px-1.5 pt-4 pb-8">
      <div className="relative rounded-[14px] bg-[#EFB8C8] px-4 pt-6 pb-8">
        <p className="mx-auto max-w-[310px] text-center font-serif text-[16px] font-medium leading-relaxed text-[#6F6060]">
          {introText}
        </p>

        {/* Thẻ form trắng nổi nhô xuống dưới */}
        <div className="mx-auto mt-5 w-full max-w-[300px] rounded-[8px] border border-[#E0E0E0] bg-white p-5 shadow-[0_6px_20px_rgba(53,48,47,0.12)]">
          <h3 className="text-center text-[16px] font-bold text-[#35302F]">
            Xác nhận tham dự
          </h3>

          {submitted ? (
            <div className="mt-4 py-4 text-center">
              <CheckCircle
                size={42}
                weight="duotone"
                className="mx-auto text-[#2F855A]"
              />
              <p className="mt-2.5 text-[14px] font-semibold text-[#35302F]">
                Cảm ơn {guestName} đã phản hồi!
              </p>
              <p className="mt-1 text-[12px] text-[#6F6060]">
                {attending
                  ? `Gia đình rất hân hạnh đón tiếp (${guestCount} người).`
                  : "Rất tiếc bạn chưa thu xếp được. Cảm ơn lời chúc của bạn!"}
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="mt-4 text-[12px] font-medium text-[#922B3E] underline"
              >
                Cập nhật lại phản hồi
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-3.5 space-y-3">
              <div>
                <label
                  htmlFor="rsvp-name"
                  className="block text-[12px] font-medium text-[#35302F] mb-1"
                >
                  Họ và tên
                </label>
                <input
                  id="rsvp-name"
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Nhập tên của bạn"
                  className="w-full rounded-[6px] border border-[#E0E0E0] px-3 py-2 text-[13px] text-[#35302F] placeholder:text-[#9A9090] focus:border-[#922B3E] focus:outline-none"
                />
              </div>

              <div>
                <span className="block text-[12px] font-medium text-[#35302F] mb-1.5">
                  Bạn sẽ tham dự chứ?
                </span>
                <div className="space-y-1.5 text-[12px] text-[#35302F]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attending"
                      checked={attending}
                      onChange={() => setAttending(true)}
                      className="accent-[#922B3E]"
                    />
                    <span>Có, tôi sẽ tham dự</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      name="attending"
                      checked={!attending}
                      onChange={() => setAttending(false)}
                      className="accent-[#922B3E]"
                    />
                    <span>Tôi bận, rất tiếc không thể tham dự</span>
                  </label>
                </div>
              </div>

              {attending && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label
                      htmlFor="rsvp-count"
                      className="block text-[12px] font-medium text-[#35302F] mb-1"
                    >
                      Số người đi cùng
                    </label>
                    <select
                      id="rsvp-count"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full rounded-[6px] border border-[#E0E0E0] bg-white px-2.5 py-2 text-[12px] text-[#35302F] focus:border-[#922B3E] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                        <option key={num} value={num}>
                          {num} người
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="rsvp-side"
                      className="block text-[12px] font-medium text-[#35302F] mb-1"
                    >
                      Khách phía
                    </label>
                    <select
                      id="rsvp-side"
                      value={guestSide}
                      onChange={(e) =>
                        setGuestSide(e.target.value as GuestSide)
                      }
                      className="w-full rounded-[6px] border border-[#E0E0E0] bg-white px-2.5 py-2 text-[12px] text-[#35302F] focus:border-[#922B3E] focus:outline-none"
                    >
                      <option value="both">Cả hai bên</option>
                      <option value="bride">Nhà Gái</option>
                      <option value="groom">Nhà Trai</option>
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-message"
                  className="block text-[12px] font-medium text-[#35302F] mb-1"
                >
                  Lời nhắn (tùy chọn)
                </label>
                <textarea
                  id="rsvp-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Lưu ý món ăn hoặc lời nhắn..."
                  className="w-full resize-none rounded-[6px] border border-[#E0E0E0] px-3 py-1.5 text-[12px] text-[#35302F] placeholder:text-[#9A9090] focus:border-[#922B3E] focus:outline-none"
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
                className="w-full rounded-[6px] bg-[#922B3E] py-2.5 text-[13px] font-semibold text-white transition active:scale-[0.98] hover:bg-[#7B2333] disabled:opacity-60"
              >
                {submitting ? "Đang gửi..." : "Gửi xác nhận"}
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
