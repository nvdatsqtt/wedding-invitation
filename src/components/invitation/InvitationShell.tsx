"use client";

import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildWeddingCalendar } from "@/lib/calendar";
import {
  CeremonyType,
  filterEventsForCeremony,
  getCeremonyLabel,
} from "@/lib/ceremony";
import { GuestSide, WeddingBundle, WishEntry } from "@/types/wedding";
import { AlbumLightbox } from "./AlbumLightbox";
import { CalendarPolaroidSection } from "./CalendarPolaroidSection";
import { CouplePortraitsSection } from "./CouplePortraitsSection";
import { FloatingControls } from "./FloatingControls";
import { FormalInviteSection } from "./FormalInviteSection";
import { GiftQrModal } from "./GiftQrModal";
import { GiftTriggerSection } from "./GiftTriggerSection";
import { HeartBurstCanvas } from "./HeartBurstCanvas";
import { HeroEnvelopeSection } from "./HeroEnvelopeSection";
import { ParentsInfoSection } from "./ParentsInfoSection";
import { PhotoAlbumSection } from "./PhotoAlbumSection";
import { RsvpSection } from "./RsvpSection";
import { ScheduleSection } from "./ScheduleSection";
import { ThankYouFooter } from "./ThankYouFooter";
import { WelcomeEnvelopeGate } from "./WelcomeEnvelopeGate";
import { WishSheetModal } from "./WishSheetModal";

interface InvitationShellProps {
  bundle: WeddingBundle;
  guestName: string;
  defaultGuestSide?: GuestSide;
  ceremonyType?: CeremonyType;
}

/**
 * Khung điều phối chính của thiệp cưới phía khách mời.
 * Giữ tỉ lệ cột di động (max-w-[430px]) căn giữa trên desktop và tràn viền mượt mà trên điện thoại.
 */
export function InvitationShell({
  bundle,
  guestName,
  defaultGuestSide = "both",
  ceremonyType,
}: InvitationShellProps) {
  const { config, events, giftAccounts } = bundle;
  const resolvedCeremonyType = ceremonyType ?? config.ceremony_type;
  const resolvedCeremonyLabel = getCeremonyLabel(resolvedCeremonyType);
  const visibleEvents = useMemo(
    () =>
      filterEventsForCeremony(
        events,
        resolvedCeremonyType,
        config.ceremony_events
      ),
    [events, resolvedCeremonyType, config.ceremony_events]
  );
  const calendar = useMemo(
    () => buildWeddingCalendar(config.wedding_date),
    [config.wedding_date]
  );

  const [isOpened, setIsOpened] = useState(!config.enable_welcome_gate);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [isAutoScrolling, setIsAutoScrolling] = useState(
    !config.enable_welcome_gate && config.enable_auto_scroll
  );
  const [userPausedScroll, setUserPausedScroll] = useState(false);

  const [wishes, setWishes] = useState<WishEntry[]>(bundle.wishes);
  const [likesCount, setLikesCount] = useState<number>(config.likes_count);
  const [heartBurstCount, setHeartBurstCount] = useState(0);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [wishModalOpen, setWishModalOpen] = useState(false);
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const chimeTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Phát giai điệu nhẹ bằng Web Audio API khi chưa gắn file MP3 riêng, đảm bảo nút nhạc hoạt động sạch không lỗi 404
  const stopFallbackChime = useCallback(() => {
    if (chimeTimerRef.current) {
      clearInterval(chimeTimerRef.current);
      chimeTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => undefined);
      audioCtxRef.current = null;
    }
  }, []);

  const startMusic = useCallback(() => {
    if (config.music_url.trim()) {
      if (!audioRef.current) {
        const audio = new Audio(config.music_url.trim());
        audio.loop = true;
        audioRef.current = audio;
      }
      audioRef.current
        .play()
        .then(() => setIsPlayingMusic(true))
        .catch(() => setIsPlayingMusic(false));
      return;
    }

    try {
      stopFallbackChime();
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const notes = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 659.25];
      let step = 0;

      const playNote = () => {
        if (!audioCtxRef.current || audioCtxRef.current.state === "closed")
          return;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = notes[step % notes.length] || 523.25;
        gain.gain.setValueAtTime(0.001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.03, ctx.currentTime + 0.08);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.1);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.15);
        step += 1;
      };

      playNote();
      chimeTimerRef.current = setInterval(playNote, 950);
      setIsPlayingMusic(true);
    } catch {
      setIsPlayingMusic(false);
    }
  }, [config.music_url, stopFallbackChime]);

  const pauseMusic = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
    }
    stopFallbackChime();
    setIsPlayingMusic(false);
  }, [stopFallbackChime]);

  const handleToggleMusic = useCallback(() => {
    if (isPlayingMusic) {
      pauseMusic();
    } else {
      startMusic();
    }
  }, [isPlayingMusic, pauseMusic, startMusic]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      stopFallbackChime();
    };
  }, [stopFallbackChime]);

  // Chạm nút mở thiệp: mở khóa nhạc nền và kích hoạt tự cuộn nhẹ nếu cấu hình cho phép
  const handleOpenInvitation = useCallback(() => {
    setIsOpened(true);
    startMusic();
    if (config.enable_auto_scroll) {
      setIsAutoScrolling(true);
      setUserPausedScroll(false);
    }
  }, [config.enable_auto_scroll, startMusic]);

  // Tự động cuộn mượt mà theo chiều dọc, dừng ngay lập tức khi khách chạm hoặc cuộn tay
  useEffect(() => {
    if (!isOpened || !isAutoScrolling) return;

    const pauseOnUserAction = () => {
      setIsAutoScrolling(false);
      setUserPausedScroll(true);
    };

    window.addEventListener("wheel", pauseOnUserAction, { passive: true });
    window.addEventListener("touchstart", pauseOnUserAction, { passive: true });
    window.addEventListener("pointerdown", pauseOnUserAction, { passive: true });

    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (window.scrollY >= maxScroll - 2) {
        setIsAutoScrolling(false);
        return;
      }
      window.scrollBy({ top: 34 * dt, behavior: "auto" });
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("wheel", pauseOnUserAction);
      window.removeEventListener("touchstart", pauseOnUserAction);
      window.removeEventListener("pointerdown", pauseOnUserAction);
    };
  }, [isAutoScrolling, isOpened]);

  const handleFireHearts = async () => {
    setHeartBurstCount((prev) => prev + 1);
    try {
      const res = await fetch("/api/likes", { method: "POST" });
      if (res.ok) {
        const data = (await res.json()) as { likes_count: number };
        setLikesCount(data.likes_count);
      }
    } catch {
      // Bỏ qua lỗi mạng nhẹ khi hiệu ứng bắn tim vẫn hiển thị cho khách
    }
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F0F2F5] flex justify-center">
      <AnimatePresence>
        {!isOpened && (
          <WelcomeEnvelopeGate
            guestName={guestName}
            groomName={config.groom_name}
            brideName={config.bride_name}
            monogramLeft={config.monogram_left}
            monogramRight={config.monogram_right}
            dateLabel={calendar.heroDateLabel}
            onOpen={handleOpenInvitation}
          />
        )}
      </AnimatePresence>

      {/* Cột thiệp trung tâm chuẩn tỉ lệ mobile (430px) */}
      <main className="relative w-full max-w-[430px] min-h-[100dvh] bg-[#F1F0EF] shadow-[0_12px_40px_rgba(111,96,96,0.16)] overflow-x-hidden">
        <HeroEnvelopeSection
          config={config}
          heroDateLabel={calendar.heroDateLabel}
        />

        <CalendarPolaroidSection
          polaroidImage={config.media.polaroid}
          polaroidCaption={config.polaroid_caption}
          calendar={calendar}
        />

        <FormalInviteSection
          guestName={guestName}
          brideName={config.bride_name}
          groomName={config.groom_name}
          ceremonyLabel={resolvedCeremonyLabel}
        />

        <CouplePortraitsSection
          bridePortrait={config.media.bridePortrait}
          groomPortrait={config.media.groomPortrait}
          brideName={config.bride_name}
          groomName={config.groom_name}
          quoteLeft={config.vertical_quote_left}
          quoteRight={config.vertical_quote_right}
        />

        <ParentsInfoSection
          brideFather={config.bride_father}
          brideMother={config.bride_mother}
          brideAddress={config.bride_address}
          groomFather={config.groom_father}
          groomMother={config.groom_mother}
          groomAddress={config.groom_address}
        />

        <ScheduleSection
          events={visibleEvents}
          hospitalityNote={config.hospitality_note}
        />

        <PhotoAlbumSection
          album={config.media.album}
          onSelectPhoto={(index) => setLightboxIndex(index)}
        />

        <RsvpSection
          introText={config.rsvp_intro}
          initialGuestName={guestName}
          defaultGuestSide={defaultGuestSide}
        />

        <GiftTriggerSection onOpenGiftModal={() => setGiftModalOpen(true)} />

        <ThankYouFooter
          backgroundUrl={config.media.thankYouBg}
          title={config.thank_you_title}
          body={config.thank_you_body}
        />
      </main>

      {isOpened && (
        <FloatingControls
          toolbarAvatar={config.media.toolbarAvatar}
          wishes={wishes}
          isPlayingMusic={isPlayingMusic}
          showResumeScroll={
            config.enable_auto_scroll && userPausedScroll && !isAutoScrolling
          }
          likesCount={likesCount}
          onToggleMusic={handleToggleMusic}
          onResumeAutoScroll={() => {
            setUserPausedScroll(false);
            setIsAutoScrolling(true);
          }}
          onOpenWishModal={() => setWishModalOpen(true)}
          onFireHearts={handleFireHearts}
          onOpenGiftModal={() => setGiftModalOpen(true)}
          onLike={handleFireHearts}
        />
      )}

      <HeartBurstCanvas triggerCount={heartBurstCount} />

      <AlbumLightbox
        images={config.media.album}
        activeIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={(nextIdx) => setLightboxIndex(nextIdx)}
      />

      <WishSheetModal
        open={wishModalOpen}
        defaultName={guestName}
        onClose={() => setWishModalOpen(false)}
        onWishCreated={(newWish) => {
          setWishes((prev) => [newWish, ...prev]);
          setHeartBurstCount((prev) => prev + 1);
        }}
      />

      <GiftQrModal
        open={giftModalOpen}
        accounts={giftAccounts}
        onClose={() => setGiftModalOpen(false)}
      />
    </div>
  );
}
