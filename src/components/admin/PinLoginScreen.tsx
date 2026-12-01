"use client";

import { Backspace, LockKey, WarningCircle } from "@phosphor-icons/react";
import { useCallback, useEffect, useState } from "react";

interface PinLoginScreenProps {
  usingDefaultPin: boolean;
  onSuccess: () => void;
}

const KEYPAD_NUMBERS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Màn hình đăng nhập bằng mã PIN 6 số với bàn phím cảm ứng lớn tối ưu cho điện thoại.
 * Hỗ trợ đồng thời thao tác chạm màn hình và gõ phím số từ bàn phím máy tính.
 */
export function PinLoginScreen({
  usingDefaultPin,
  onSuccess,
}: PinLoginScreenProps) {
  const [pin, setPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submitPin = useCallback(
    async (fullPin: string) => {
      if (submitting || fullPin.length !== 6) return;
      setSubmitting(true);
      setError("");

      try {
        const res = await fetch("/api/admin/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: fullPin }),
        });
        const data = (await res.json()) as {
          authenticated?: boolean;
          error?: string;
        };
        if (!res.ok || !data.authenticated) {
          setError(data.error || "Mã PIN không chính xác.");
          setPin("");
          return;
        }
        onSuccess();
      } catch {
        setError("Lỗi kết nối máy chủ. Vui lòng thử lại.");
        setPin("");
      } finally {
        setSubmitting(false);
      }
    },
    [onSuccess, submitting]
  );

  const appendDigit = useCallback(
    (digit: string) => {
      if (submitting) return;
      setError("");
      setPin((prev) => {
        if (prev.length >= 6) return prev;
        const next = prev + digit;
        if (next.length === 6) {
          void submitPin(next);
        }
        return next;
      });
    },
    [submitPin, submitting]
  );

  const removeLastDigit = useCallback(() => {
    if (submitting) return;
    setError("");
    setPin((prev) => prev.slice(0, -1));
  }, [submitting]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) {
        appendDigit(e.key);
      } else if (e.key === "Backspace") {
        removeLastDigit();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [appendDigit, removeLastDigit]);

  return (
    <div className="min-h-[100dvh] bg-[#F0F2F5] flex items-center justify-center p-4">
      <div className="w-full max-w-[390px] rounded-[24px] bg-white p-6 shadow-xl border border-[#E6E0E2]">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FDF2F5] text-[#922B3E]">
          <LockKey size={28} weight="duotone" />
        </div>

        <h1 className="mt-4 text-center font-serif text-[26px] font-bold text-[#35302F]">
          Quản Trị Thiệp Cưới
        </h1>
        <p className="mt-1 text-center text-[13px] text-[#6F6060]">
          Nhập mã PIN 6 chữ số để chỉnh sửa nội dung &amp; hình ảnh
        </p>

        {usingDefaultPin && (
          <div className="mt-3 rounded-[10px] bg-amber-50 border border-amber-200 px-3 py-2 text-[12px] text-amber-900">
            Đang dùng PIN mặc định <strong>123456</strong>. Hãy đổi biến{" "}
            <code className="font-mono">ADMIN_PIN</code> trên Vercel trước khi gửi khách.
          </div>
        )}

        {/* 6 ô chấm hiển thị số PIN đã nhập */}
        <div
          aria-label="Trạng thái mã PIN"
          className="mt-6 flex items-center justify-center gap-3"
        >
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const filled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`h-4 w-4 rounded-full transition-all ${
                  filled
                    ? "bg-[#922B3E] scale-110 shadow-xs"
                    : "border-2 border-[#D4C7CA] bg-white"
                }`}
              />
            );
          })}
        </div>

        {error && (
          <div className="mt-4 flex items-center justify-center gap-1.5 rounded-[8px] bg-red-50 px-3 py-2 text-[12px] font-medium text-red-700">
            <WarningCircle size={16} weight="fill" className="shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Bàn phím số cảm ứng lớn */}
        <div className="mt-6 grid grid-cols-3 gap-3">
          {KEYPAD_NUMBERS.map((num) => (
            <button
              key={num}
              type="button"
              disabled={submitting}
              onClick={() => appendDigit(num)}
              className="h-14 rounded-[14px] bg-[#F7F5F6] text-[22px] font-semibold text-[#35302F] transition active:scale-[0.95] active:bg-[#EFB8C8]/40 hover:bg-[#EFEAEB] disabled:opacity-50"
            >
              {num}
            </button>
          ))}

          <button
            type="button"
            disabled={submitting}
            onClick={() => {
              setPin("");
              setError("");
            }}
            className="h-14 rounded-[14px] bg-[#F7F5F6] text-[13px] font-medium text-[#6F6060] transition active:scale-[0.95] hover:bg-[#EFEAEB]"
          >
            Xóa hết
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={() => appendDigit("0")}
            className="h-14 rounded-[14px] bg-[#F7F5F6] text-[22px] font-semibold text-[#35302F] transition active:scale-[0.95] active:bg-[#EFB8C8]/40 hover:bg-[#EFEAEB]"
          >
            0
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={removeLastDigit}
            aria-label="Xóa một số"
            className="flex h-14 items-center justify-center rounded-[14px] bg-[#F7F5F6] text-[#35302F] transition active:scale-[0.95] hover:bg-[#EFEAEB]"
          >
            <Backspace size={24} weight="regular" />
          </button>
        </div>

        {submitting && (
          <p className="mt-4 text-center text-[12px] font-medium text-[#922B3E]">
            Đang kiểm tra mã PIN...
          </p>
        )}
      </div>
    </div>
  );
}
