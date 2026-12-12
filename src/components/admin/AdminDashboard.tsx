"use client";

import {
  ArrowSquareOut,
  CalendarBlank,
  FloppyDisk,
  Gift,
  Heart,
  Images,
  SignOut,
  UsersThree,
} from "@phosphor-icons/react";
import { useEffect, useState } from "react";
import { formatWeddingDateDots } from "@/lib/events";
import { WeddingBundle } from "@/types/wedding";
import { TabCoupleFamily } from "./TabCoupleFamily";
import { TabEvents } from "./TabEvents";
import { TabGiftQr } from "./TabGiftQr";
import { TabGuestsRsvpWishes } from "./TabGuestsRsvpWishes";
import { TabMediaAlbum } from "./TabMediaAlbum";

type AdminTab = "couple" | "events" | "media" | "gift" | "guests";

interface AdminDashboardProps {
  storageMode: "supabase" | "local";
  usingDefaultPin: boolean;
  onLogout: () => void;
}

const TABS: {
  id: AdminTab;
  label: string;
  Icon: typeof Heart;
}[] = [
  { id: "couple", label: "Cặp đôi", Icon: Heart },
  { id: "events", label: "Lịch trình", Icon: CalendarBlank },
  { id: "media", label: "Hình ảnh", Icon: Images },
  { id: "gift", label: "Quà QR", Icon: Gift },
  { id: "guests", label: "Khách & RSVP", Icon: UsersThree },
];

/**
 * Bảng điều khiển quản trị Mobile-First gồm 5 tab trực quan cho Cô dâu & Chú rể.
 */
export function AdminDashboard({
  storageMode,
  usingDefaultPin,
  onLogout,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminTab>("couple");
  const [bundle, setBundle] = useState<WeddingBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    async function load() {
      try {
        const res = await fetch("/api/admin/config");
        if (res.ok && mounted) {
          const data = (await res.json()) as WeddingBundle;
          setBundle(data);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }
    void load();
    return () => {
      mounted = false;
    };
  }, []);

  async function handleSaveConfig() {
    if (!bundle) return;
    setSaving(true);
    setFeedback(null);
    try {
      const { id: _id, likes_count: _likes, updated_at: _upd, ...editableConfig } =
        bundle.config;
      void _id;
      void _likes;
      void _upd;

      const res = await fetch("/api/admin/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          config: editableConfig,
          events: bundle.events,
          giftAccounts: bundle.giftAccounts,
        }),
      });
      const data = (await res.json()) as WeddingBundle & { error?: string };
      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error || "Không thể lưu thay đổi.",
        });
        return;
      }
      setBundle(data);
      setFeedback({
        type: "success",
        text: "Đã lưu thay đổi! Trang thiệp đã cập nhật ngay lập tức.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Lỗi mạng khi lưu cấu hình.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleLogoutClick() {
    await fetch("/api/admin/auth", { method: "DELETE" });
    onLogout();
  }

  const showSaveButton = activeTab !== "guests";

  return (
    <div className="min-h-[100dvh] bg-[#F0F2F5] pb-24">
      {/* Thanh tiêu đề dính trên cùng */}
      <header className="sticky top-0 z-30 border-b border-[#E7E1E3] bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-4 py-3">
          <div>
            <h1 className="font-serif text-[20px] font-bold text-[#922B3E] leading-tight">
              Studio Quản Trị Thiệp
            </h1>
            <p className="text-[11px] text-[#6F6060]">
              Lưu trữ:{" "}
              <strong>
                {storageMode === "supabase"
                  ? "Supabase Cloud"
                  : "Local Dev Fallback"}
              </strong>
              {usingDefaultPin ? " • Đang dùng PIN mặc định" : ""}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 rounded-full border border-[#EFB8C8] bg-[#FDF2F5] px-3 py-1.5 text-[12px] font-medium text-[#922B3E]"
            >
              <span>Xem thiệp</span>
              <ArrowSquareOut size={14} />
            </a>

            <button
              type="button"
              onClick={handleLogoutClick}
              aria-label="Đăng xuất"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E0DADB] text-[#6F6060] hover:bg-[#F7F5F6]"
            >
              <SignOut size={16} />
            </button>
          </div>
        </div>

        {/* Thanh 5 Tab cuộn ngang mượt trên điện thoại */}
        <nav className="mx-auto flex max-w-4xl gap-1 overflow-x-auto px-3 pb-2">
          {TABS.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setActiveTab(id);
                  setFeedback(null);
                }}
                className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-semibold transition ${
                  active
                    ? "bg-[#922B3E] text-white shadow-xs"
                    : "bg-[#F7F5F6] text-[#6F6060] hover:bg-[#EFEAEB]"
                }`}
              >
                <Icon size={15} weight={active ? "fill" : "regular"} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-4xl px-3 pt-4">
        {feedback && (
          <div
            className={`mb-4 rounded-[10px] px-4 py-2.5 text-[13px] font-medium ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {feedback.text}
          </div>
        )}

        {loading || !bundle ? (
          <div className="rounded-[14px] bg-white p-8 text-center text-[14px] text-[#6F6060]">
            Đang tải cấu hình thiệp cưới...
          </div>
        ) : (
          <>
            {activeTab === "couple" && (
              <TabCoupleFamily
                config={bundle.config}
                onChange={(config) => setBundle({ ...bundle, config })}
              />
            )}
            {activeTab === "events" && (
              <TabEvents
                events={bundle.events}
                ceremonyEvents={bundle.config.ceremony_events}
                defaultDateLabel={formatWeddingDateDots(
                  bundle.config.wedding_date
                )}
                defaultLunarLabel={bundle.config.lunar_date_text}
                onChange={(events) => setBundle({ ...bundle, events })}
                onChangeCeremonyEvents={(ceremony_events) =>
                  setBundle({
                    ...bundle,
                    config: { ...bundle.config, ceremony_events },
                  })
                }
              />
            )}
            {activeTab === "media" && (
              <TabMediaAlbum
                media={bundle.config.media}
                onChange={(media) =>
                  setBundle({
                    ...bundle,
                    config: { ...bundle.config, media },
                  })
                }
              />
            )}
            {activeTab === "gift" && (
              <TabGiftQr
                accounts={bundle.giftAccounts}
                onChange={(giftAccounts) =>
                  setBundle({ ...bundle, giftAccounts })
                }
              />
            )}
            {activeTab === "guests" && (
              <TabGuestsRsvpWishes
                defaultCeremonyType={bundle.config.ceremony_type}
              />
            )}
          </>
        )}
      </main>

      {/* Thanh Lưu thay đổi cố định ở đáy màn hình điện thoại */}
      {showSaveButton && bundle && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7E1E3] bg-white/95 px-4 py-3 backdrop-blur-xs">
          <div className="mx-auto flex max-w-4xl items-center justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={handleSaveConfig}
              className="flex w-full sm:w-auto items-center justify-center gap-2 rounded-full bg-[#922B3E] px-6 py-2.5 text-[14px] font-semibold text-white shadow-md transition active:scale-[0.98] hover:bg-[#7A2232] disabled:opacity-60"
            >
              <FloppyDisk size={18} weight="bold" />
              <span>{saving ? "Đang lưu thay đổi..." : "Lưu thay đổi"}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
