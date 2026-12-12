"use client";

import {
  ArrowSquareOut,
  Check,
  Copy,
  DownloadSimple,
  Eye,
  EyeSlash,
  Info,
  LinkSimple,
  Sparkle,
  Trash,
} from "@phosphor-icons/react";
import { useEffect, useMemo, useState } from "react";
import {
  buildQuickInviteUrl,
  CEREMONY_OPTIONS,
  getCeremonyLabel,
} from "@/lib/ceremony";
import {
  CeremonyType,
  GuestLink,
  GuestSide,
  RsvpEntry,
  WishEntry,
} from "@/types/wedding";

interface TabGuestsRsvpWishesProps {
  defaultCeremonyType?: CeremonyType;
}

/**
 * Tab 5 trong Admin: Tạo link mời nhanh trực tiếp từ URL, tạo short link, thống kê & xuất CSV RSVP, duyệt lời chúc.
 */
export function TabGuestsRsvpWishes({
  defaultCeremonyType = "thanh-hon",
}: TabGuestsRsvpWishesProps) {
  const [rsvps, setRsvps] = useState<RsvpEntry[]>([]);
  const [wishes, setWishes] = useState<WishEntry[]>([]);
  const [guestLinks, setGuestLinks] = useState<GuestLink[]>([]);
  const [loading, setLoading] = useState(true);

  const [quickGuestName, setQuickGuestName] = useState("");
  const [quickCeremony, setQuickCeremony] =
    useState<CeremonyType>(defaultCeremonyType);

  const [bulkNames, setBulkNames] = useState("");
  const [bulkSide, setBulkSide] = useState<GuestSide>("both");
  const [creatingLinks, setCreatingLinks] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [filterSide, setFilterSide] = useState<"all" | GuestSide>("all");

  useEffect(() => {
    setQuickCeremony(defaultCeremonyType);
  }, [defaultCeremonyType]);

  useEffect(() => {
    let active = true;
    async function loadInitial() {
      try {
        const [rsvpRes, wishRes, guestRes] = await Promise.all([
          fetch("/api/admin/rsvps"),
          fetch("/api/admin/wishes"),
          fetch("/api/admin/guests"),
        ]);
        if (!active) return;
        if (rsvpRes.ok) {
          const d = (await rsvpRes.json()) as { rsvps: RsvpEntry[] };
          if (active) setRsvps(d.rsvps);
        }
        if (wishRes.ok) {
          const d = (await wishRes.json()) as { wishes: WishEntry[] };
          if (active) setWishes(d.wishes);
        }
        if (guestRes.ok) {
          const d = (await guestRes.json()) as { guests: GuestLink[] };
          if (active) setGuestLinks(d.guests);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadInitial();
    return () => {
      active = false;
    };
  }, []);

  const attendingList = rsvps.filter((r) => r.attending);
  const totalHeadcount = attendingList.reduce((acc, r) => acc + r.guest_count, 0);
  const declinedCount = rsvps.filter((r) => !r.attending).length;

  const filteredRsvps =
    filterSide === "all"
      ? rsvps
      : rsvps.filter((r) => r.guest_side === filterSide);

  async function handleCreateGuestLinks(e: React.FormEvent) {
    e.preventDefault();
    if (!bulkNames.trim()) return;
    setCreatingLinks(true);
    try {
      const res = await fetch("/api/admin/guests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          namesText: bulkNames,
          guest_side: bulkSide,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { created: GuestLink[] };
        setGuestLinks((prev) => [...data.created, ...prev]);
        setBulkNames("");
      }
    } finally {
      setCreatingLinks(false);
    }
  }

  async function copyToClipboard(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 2000);
    } catch {
      // Bỏ qua nếu môi trường chặn clipboard
    }
  }

  function buildFullLink(pathOrQuery: string): string {
    if (typeof window === "undefined") return pathOrQuery;
    return `${window.location.origin}${pathOrQuery}`;
  }

  const siteOrigin =
    typeof window !== "undefined" ? window.location.origin : "";
  const quickLinkPath = useMemo(
    () => buildQuickInviteUrl("", quickGuestName, quickCeremony),
    [quickGuestName, quickCeremony]
  );
  const quickLinkFull = siteOrigin
    ? buildQuickInviteUrl(siteOrigin, quickGuestName, quickCeremony)
    : quickLinkPath;

  if (loading) {
    return (
      <div className="rounded-[14px] bg-white p-8 text-center text-[13px] text-[#6F6060]">
        Đang tải danh sách khách mời, RSVP và lời chúc...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 1. Tạo nhanh link mời trực tiếp (không cần short link) */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <div className="flex items-center gap-2 text-[#922B3E]">
          <Sparkle size={18} weight="bold" />
          <h2 className="text-[15px] font-bold">
            1. Tạo nhanh Link mời trực tiếp (Không cần short link)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Tên khách mời
            </label>
            <input
              type="text"
              value={quickGuestName}
              onChange={(e) => setQuickGuestName(e.target.value)}
              placeholder="Ví dụ: Anh Nam & Gia đình"
              className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
            />
          </div>

          <div>
            <label className="block text-[12px] font-medium text-[#35302F] mb-1">
              Loại hôn lễ
            </label>
            <div className="grid grid-cols-3 gap-1.5">
              {CEREMONY_OPTIONS.map((opt) => {
                const active = quickCeremony === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setQuickCeremony(opt.value)}
                    className={`rounded-[8px] border px-2 py-2 text-[12px] font-medium transition ${
                      active
                        ? "border-[#922B3E] bg-[#922B3E] text-white"
                        : "border-[#D8D0D2] bg-white text-[#35302F] hover:bg-[#FAF7F8]"
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-[10px] border border-[#EFB8C8] bg-[#FDF2F5] p-3 space-y-2">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-[#922B3E]">
              Link mời xem trước ({getCeremonyLabel(quickCeremony)})
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => copyToClipboard("quick-url", quickLinkFull)}
                className="inline-flex items-center gap-1 rounded-full bg-[#922B3E] px-3 py-1 text-[11px] font-medium text-white hover:bg-[#7A2232]"
              >
                {copiedKey === "quick-url" ? (
                  <>
                    <Check size={12} weight="bold" />
                    <span>Đã copy link</span>
                  </>
                ) : (
                  <>
                    <Copy size={12} />
                    <span>Copy link</span>
                  </>
                )}
              </button>
              <a
                href={quickLinkPath}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-full border border-[#D8D0D2] bg-white px-3 py-1 text-[11px] font-medium text-[#35302F] hover:bg-[#F7F5F6]"
              >
                <span>Mở thử</span>
                <ArrowSquareOut size={12} />
              </a>
            </div>
          </div>
          <p className="break-all rounded-[6px] bg-white px-2.5 py-2 font-mono text-[12px] text-[#35302F] border border-[#EFEAEB]">
            {quickLinkFull}
          </p>
        </div>

        {/* Hướng dẫn tự sửa trực tiếp từ URL */}
        <div className="rounded-[10px] border border-[#EFEAEB] bg-[#FAF7F8] p-3 text-[12px] text-[#35302F] space-y-1.5">
          <p className="flex items-center gap-1.5 font-semibold text-[#922B3E]">
            <Info size={15} weight="fill" />
            <span>Hướng dẫn tự sửa nhanh trực tiếp trên URL (không cần vào Admin)</span>
          </p>
          <p>
            • Cấu trúc chuẩn:{" "}
            <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] border border-[#E7E1E3]">
              {siteOrigin || "https://ten-mien-cua-ban"}/?to=Tên+Khách&amp;le=thanh-hon
            </code>
          </p>
          <p>
            • Sửa tên khách (<code className="font-mono font-semibold">to=</code>): thay dấu cách bằng{" "}
            <code className="font-mono font-semibold">+</code> để Zalo/Messenger không bị đứt link (ví dụ:{" "}
            <code className="font-mono text-[11px]">?to=Chị+Linh+và+Gia+đình</code>).
          </p>
          <p>
            • Sửa loại hôn lễ (<code className="font-mono font-semibold">le=</code>): dùng 1 trong 3 mã{" "}
            <code className="rounded bg-white px-1 font-mono text-[11px] border border-[#E7E1E3]">
              thanh-hon
            </code>{" "}
            (Lễ Thành hôn),{" "}
            <code className="rounded bg-white px-1 font-mono text-[11px] border border-[#E7E1E3]">
              vu-quy
            </code>{" "}
            (Lễ Vu quy),{" "}
            <code className="rounded bg-white px-1 font-mono text-[11px] border border-[#E7E1E3]">
              bao-hy
            </code>{" "}
            (Lễ Báo hỷ).
          </p>
        </div>
      </section>

      {/* 2. Tạo danh sách link rút gọn lưu sẵn */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <div className="flex items-center gap-2 text-[#922B3E]">
          <LinkSimple size={18} weight="bold" />
          <h2 className="text-[15px] font-bold">
            2. Tạo danh sách Short Link (/m/ten-khach)
          </h2>
        </div>

        <form onSubmit={handleCreateGuestLinks} className="space-y-2.5">
          <textarea
            rows={3}
            value={bulkNames}
            onChange={(e) => setBulkNames(e.target.value)}
            placeholder={
              "Nhập 1 hoặc nhiều tên khách (mỗi dòng 1 tên), ví dụ:\nAnh Nam\nChị Linh & Gia đình\nBạn Hoàng"
            }
            className="w-full rounded-[8px] border border-[#D8D0D2] px-3 py-2 text-[13px]"
          />

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={bulkSide}
              onChange={(e) => setBulkSide(e.target.value as GuestSide)}
              className="rounded-[8px] border border-[#D8D0D2] bg-white px-3 py-2 text-[13px]"
            >
              <option value="both">Khách chung 2 bên</option>
              <option value="bride">Khách Nhà Gái</option>
              <option value="groom">Khách Nhà Trai</option>
            </select>

            <button
              type="submit"
              disabled={creatingLinks}
              className="rounded-[8px] bg-[#922B3E] px-4 py-2 text-[13px] font-medium text-white hover:bg-[#7A2232] disabled:opacity-60"
            >
              {creatingLinks ? "Đang tạo..." : "Tạo danh sách link"}
            </button>
          </div>
        </form>

        {guestLinks.length > 0 && (
          <div className="mt-3 divide-y divide-[#EFEAEB] rounded-[10px] border border-[#EFEAEB]">
            {guestLinks.map((guest) => {
              const slugUrl = buildFullLink(`/m/${guest.slug}`);
              const queryUrl = buildFullLink(
                `/?to=${encodeURIComponent(guest.guest_name)}`
              );
              return (
                <div
                  key={guest.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 text-[13px]"
                >
                  <div>
                    <p className="font-semibold text-[#35302F]">
                      {guest.guest_name}
                    </p>
                    <p className="text-[11px] text-[#6F6060] font-mono">
                      /m/{guest.slug}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(`slug-${guest.id}`, slugUrl)
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F5] px-2.5 py-1 text-[11px] font-medium text-[#922B3E] border border-[#EFB8C8]"
                    >
                      {copiedKey === `slug-${guest.id}` ? (
                        <>
                          <Check size={12} weight="bold" />
                          <span>Đã copy</span>
                        </>
                      ) : (
                        <>
                          <Copy size={12} />
                          <span>Copy link gọn</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        copyToClipboard(`q-${guest.id}`, queryUrl)
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#F7F5F6] px-2.5 py-1 text-[11px] font-medium text-[#35302F] border border-[#E0DADB]"
                    >
                      {copiedKey === `q-${guest.id}` ? "Đã copy" : "Copy ?to="}
                    </button>

                    <a
                      href={`/m/${guest.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-[#F7F5F6] px-2.5 py-1 text-[11px] font-medium text-[#35302F] border border-[#E0DADB]"
                    >
                      Mở thử
                    </a>

                    <button
                      type="button"
                      onClick={async () => {
                        await fetch(`/api/admin/guests?id=${guest.id}`, {
                          method: "DELETE",
                        });
                        setGuestLinks((prev) =>
                          prev.filter((item) => item.id !== guest.id)
                        );
                      }}
                      aria-label="Xóa link mời"
                      className="p-1 text-[#6F6060] hover:text-red-600"
                    >
                      <Trash size={15} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Thống kê & Danh sách RSVP */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-[15px] font-bold text-[#922B3E]">
            3. Danh sách Xác nhận tham dự (RSVP)
          </h2>
          <a
            href="/api/admin/rsvps?format=csv"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#922B3E] px-3.5 py-1.5 text-[12px] font-medium text-white hover:bg-[#7A2232]"
          >
            <DownloadSimple size={15} weight="bold" />
            <span>Xuất CSV (Excel)</span>
          </a>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-[10px] bg-[#FAF7F8] p-2.5">
            <p className="text-[18px] font-bold text-[#922B3E]">{rsvps.length}</p>
            <p className="text-[11px] text-[#6F6060]">Tổng phản hồi</p>
          </div>
          <div className="rounded-[10px] bg-emerald-50 p-2.5">
            <p className="text-[18px] font-bold text-emerald-700">
              {totalHeadcount}
            </p>
            <p className="text-[11px] text-emerald-800">Số khách tham dự</p>
          </div>
          <div className="rounded-[10px] bg-stone-100 p-2.5">
            <p className="text-[18px] font-bold text-[#6F6060]">
              {declinedCount}
            </p>
            <p className="text-[11px] text-[#6F6060]">Báo bận</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-[12px]">
          <span>Lọc theo phía:</span>
          <select
            value={filterSide}
            onChange={(e) =>
              setFilterSide(e.target.value as "all" | GuestSide)
            }
            className="rounded-[6px] border border-[#D8D0D2] bg-white px-2.5 py-1"
          >
            <option value="all">Tất cả</option>
            <option value="bride">Nhà Gái</option>
            <option value="groom">Nhà Trai</option>
            <option value="both">Cả hai bên</option>
          </select>
        </div>

        {filteredRsvps.length === 0 ? (
          <p className="py-4 text-center text-[13px] text-[#6F6060]">
            Chưa có khách nào gửi xác nhận.
          </p>
        ) : (
          <div className="divide-y divide-[#EFEAEB] rounded-[10px] border border-[#EFEAEB]">
            {filteredRsvps.map((r) => (
              <div
                key={r.id}
                className="flex items-start justify-between gap-2 p-3 text-[13px]"
              >
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-[#35302F]">
                      {r.guest_name}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        r.attending
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-700"
                      }`}
                    >
                      {r.attending
                        ? `Tham dự (${r.guest_count} người)`
                        : "Bận"}
                    </span>
                    <span className="text-[11px] text-[#6F6060]">
                      •{" "}
                      {r.guest_side === "bride"
                        ? "Nhà Gái"
                        : r.guest_side === "groom"
                        ? "Nhà Trai"
                        : "Cả hai bên"}
                    </span>
                  </div>
                  {r.message && (
                    <p className="mt-1 text-[12px] text-[#6F6060]">
                      “{r.message}”
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/rsvps?id=${r.id}`, {
                      method: "DELETE",
                    });
                    setRsvps((prev) => prev.filter((item) => item.id !== r.id));
                  }}
                  aria-label="Xóa phản hồi RSVP"
                  className="p-1 text-[#6F6060] hover:text-red-600"
                >
                  <Trash size={15} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. Quản lý lời chúc nổi */}
      <section className="rounded-[14px] bg-white p-4 shadow-xs border border-[#E7E1E3] space-y-3">
        <h2 className="text-[15px] font-bold text-[#922B3E]">
          4. Duyệt Lời chúc nổi ({wishes.length})
        </h2>

        <div className="divide-y divide-[#EFEAEB] rounded-[10px] border border-[#EFEAEB]">
          {wishes.map((w) => (
            <div
              key={w.id}
              className="flex items-start justify-between gap-2 p-3 text-[13px]"
            >
              <div className={w.is_visible ? "" : "opacity-50"}>
                <p className="font-semibold text-[#35302F]">{w.sender_name}</p>
                <p className="mt-0.5 text-[12px] text-[#6F6060]">{w.content}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={async () => {
                    const nextVisible = !w.is_visible;
                    await fetch("/api/admin/wishes", {
                      method: "PATCH",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        id: w.id,
                        is_visible: nextVisible,
                      }),
                    });
                    setWishes((prev) =>
                      prev.map((item) =>
                        item.id === w.id
                          ? { ...item, is_visible: nextVisible }
                          : item
                      )
                    );
                  }}
                  title={w.is_visible ? "Đang hiện — bấm để ẩn" : "Đang ẩn — bấm để hiện"}
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E0DADB] text-[#35302F]"
                >
                  {w.is_visible ? <Eye size={14} /> : <EyeSlash size={14} />}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await fetch(`/api/admin/wishes?id=${w.id}`, {
                      method: "DELETE",
                    });
                    setWishes((prev) => prev.filter((item) => item.id !== w.id));
                  }}
                  aria-label="Xóa lời chúc"
                  className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E0DADB] text-[#6F6060] hover:text-red-600"
                >
                  <Trash size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
