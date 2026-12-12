import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { DEFAULT_WEDDING_BUNDLE } from "@/lib/defaults";
import {
  normalizeCeremonyEventMap,
  resolveCeremonyType,
} from "@/lib/ceremony";
import { slugifyVietnamese } from "@/lib/slug";
import {
  getSupabaseAdminClient,
  isSupabaseConfigured,
  SUPABASE_MEDIA_BUCKET,
} from "@/lib/supabase";
import {
  GiftAccount,
  GuestLink,
  GuestSide,
  RsvpEntry,
  WeddingBundle,
  WeddingConfig,
  WeddingEvent,
  WeddingMedia,
  WishEntry,
} from "@/types/wedding";

const DATA_DIR = path.join(process.cwd(), "data");
const LOCAL_STORE_PATH = path.join(DATA_DIR, "local-store.json");
const LOCAL_UPLOADS_DIR = path.join(DATA_DIR, "uploads");

interface LocalStoreData {
  config: WeddingConfig;
  events: WeddingEvent[];
  giftAccounts: GiftAccount[];
  rsvps: RsvpEntry[];
  wishes: WishEntry[];
  guestLinks: GuestLink[];
}

function createInitialLocalStore(): LocalStoreData {
  return {
    config: structuredClone(DEFAULT_WEDDING_BUNDLE.config),
    events: structuredClone(DEFAULT_WEDDING_BUNDLE.events),
    giftAccounts: structuredClone(DEFAULT_WEDDING_BUNDLE.giftAccounts),
    rsvps: [],
    wishes: structuredClone(DEFAULT_WEDDING_BUNDLE.wishes),
    guestLinks: [
      {
        id: "seed-guest-1",
        slug: "anh-nam",
        guest_name: "Anh Nam",
        guest_side: "groom",
        created_at: "2026-05-01T08:00:00.000Z",
      },
      {
        id: "seed-guest-2",
        slug: "chi-linh",
        guest_name: "Chị Linh",
        guest_side: "bride",
        created_at: "2026-05-01T08:05:00.000Z",
      },
    ],
  };
}

function normalizeMedia(raw: unknown): WeddingMedia {
  const defaults = DEFAULT_WEDDING_BUNDLE.config.media;
  const source =
    raw && typeof raw === "object" ? (raw as Partial<WeddingMedia>) : {};
  const albumRaw = Array.isArray(source.album) ? source.album : [];
  const album: WeddingMedia["album"] = [
    albumRaw[0] || defaults.album[0],
    albumRaw[1] || defaults.album[1],
    albumRaw[2] || defaults.album[2],
    albumRaw[3] || defaults.album[3],
    albumRaw[4] || defaults.album[4],
    albumRaw[5] || defaults.album[5],
    albumRaw[6] || defaults.album[6],
  ];

  return {
    envelopeLeft: source.envelopeLeft || defaults.envelopeLeft,
    envelopeRight: source.envelopeRight || defaults.envelopeRight,
    polaroid: source.polaroid || defaults.polaroid,
    bridePortrait: source.bridePortrait || defaults.bridePortrait,
    groomPortrait: source.groomPortrait || defaults.groomPortrait,
    album,
    thankYouBg: source.thankYouBg || defaults.thankYouBg,
    toolbarAvatar: source.toolbarAvatar || defaults.toolbarAvatar,
    ogImage: source.ogImage || defaults.ogImage,
  };
}

async function readLocalStore(): Promise<LocalStoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(LOCAL_STORE_PATH, "utf8");
    const parsed = JSON.parse(raw) as Partial<LocalStoreData>;
    const fallback = createInitialLocalStore();
    return {
      config: {
        ...fallback.config,
        ...(parsed.config ?? {}),
        bride_address:
          typeof parsed.config?.bride_address === "string"
            ? parsed.config.bride_address
            : fallback.config.bride_address,
        groom_address:
          typeof parsed.config?.groom_address === "string"
            ? parsed.config.groom_address
            : fallback.config.groom_address,
        ceremony_type: resolveCeremonyType(
          parsed.config?.ceremony_type,
          fallback.config.ceremony_type
        ),
        ceremony_events: normalizeCeremonyEventMap(
          parsed.config?.ceremony_events,
          fallback.config.ceremony_events
        ),
        media: normalizeMedia(parsed.config?.media),
      },
      events:
        Array.isArray(parsed.events) && parsed.events.length > 0
          ? parsed.events
          : fallback.events,
      giftAccounts:
        Array.isArray(parsed.giftAccounts) && parsed.giftAccounts.length > 0
          ? parsed.giftAccounts
          : fallback.giftAccounts,
      rsvps: Array.isArray(parsed.rsvps) ? parsed.rsvps : [],
      wishes:
        Array.isArray(parsed.wishes) ? parsed.wishes : fallback.wishes,
      guestLinks:
        Array.isArray(parsed.guestLinks)
          ? parsed.guestLinks
          : fallback.guestLinks,
    };
  } catch {
    const initial = createInitialLocalStore();
    await writeLocalStore(initial);
    return initial;
  }
}

async function writeLocalStore(data: LocalStoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${LOCAL_STORE_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), "utf8");
  await fs.rename(tempPath, LOCAL_STORE_PATH);
}

/**
 * Cho biết ứng dụng đang lưu trữ qua Supabase hay Local JSON Fallback.
 */
export function getStorageMode(): "supabase" | "local" {
  return isSupabaseConfigured() ? "supabase" : "local";
}

/**
 * Đảm bảo các bản ghi mặc định tồn tại trên Supabase nếu mới chạy schema.sql lần đầu.
 */
async function ensureSupabaseSeeded(): Promise<void> {
  const sb = getSupabaseAdminClient();
  if (!sb) return;

  const { data: existing } = await sb
    .from("wedding_config")
    .select("id")
    .eq("id", "default")
    .maybeSingle();

  if (!existing) {
    const def = DEFAULT_WEDDING_BUNDLE;
    await sb.from("wedding_config").upsert(def.config);
    await sb.from("wedding_events").upsert(def.events);
    await sb.from("gift_accounts").upsert(def.giftAccounts);
    await sb.from("wishes").insert(
      def.wishes.map((w) => ({
        sender_name: w.sender_name,
        content: w.content,
        is_visible: w.is_visible,
      }))
    );
  }
}

/**
 * Lấy toàn bộ gói dữ liệu cần thiết để render trang thiệp cưới công khai.
 */
export async function getWeddingBundle(): Promise<WeddingBundle> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    return {
      config: store.config,
      events: [...store.events].sort((a, b) => a.sort_order - b.sort_order),
      giftAccounts: [...store.giftAccounts].sort(
        (a, b) => a.sort_order - b.sort_order
      ),
      wishes: store.wishes
        .filter((w) => w.is_visible)
        .sort((a, b) => b.created_at.localeCompare(a.created_at)),
    };
  }

  await ensureSupabaseSeeded();

  const [configRes, eventsRes, giftsRes, wishesRes] = await Promise.all([
    sb.from("wedding_config").select("*").eq("id", "default").single(),
    sb.from("wedding_events").select("*").order("sort_order", { ascending: true }),
    sb.from("gift_accounts").select("*").order("sort_order", { ascending: true }),
    sb
      .from("wishes")
      .select("*")
      .eq("is_visible", true)
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const rawConfig = configRes.data ?? DEFAULT_WEDDING_BUNDLE.config;
  const rawMedia =
    rawConfig.media && typeof rawConfig.media === "object"
      ? (rawConfig.media as Record<string, unknown>)
      : {};
  const resolvedCeremonyType = resolveCeremonyType(
    typeof rawConfig.ceremony_type === "string"
      ? rawConfig.ceremony_type
      : typeof rawMedia.ceremonyType === "string"
      ? rawMedia.ceremonyType
      : undefined,
    DEFAULT_WEDDING_BUNDLE.config.ceremony_type
  );

  const resolvedCeremonyEvents = normalizeCeremonyEventMap(
    rawConfig.ceremony_events ?? rawMedia.ceremonyEvents,
    DEFAULT_WEDDING_BUNDLE.config.ceremony_events
  );
  const resolvedGroomAddress =
    typeof rawConfig.groom_address === "string"
      ? rawConfig.groom_address
      : typeof rawMedia.groomAddress === "string"
      ? rawMedia.groomAddress
      : DEFAULT_WEDDING_BUNDLE.config.groom_address;
  const resolvedBrideAddress =
    typeof rawConfig.bride_address === "string"
      ? rawConfig.bride_address
      : typeof rawMedia.brideAddress === "string"
      ? rawMedia.brideAddress
      : DEFAULT_WEDDING_BUNDLE.config.bride_address;

  return {
    config: {
      ...DEFAULT_WEDDING_BUNDLE.config,
      ...rawConfig,
      ceremony_type: resolvedCeremonyType,
      ceremony_events: resolvedCeremonyEvents,
      groom_address: resolvedGroomAddress,
      bride_address: resolvedBrideAddress,
      media: normalizeMedia(rawConfig.media),
    },
    events:
      eventsRes.data && eventsRes.data.length > 0
        ? (eventsRes.data as WeddingEvent[])
        : DEFAULT_WEDDING_BUNDLE.events,
    giftAccounts:
      giftsRes.data && giftsRes.data.length > 0
        ? (giftsRes.data as GiftAccount[])
        : DEFAULT_WEDDING_BUNDLE.giftAccounts,
    wishes: (wishesRes.data as WishEntry[]) ?? [],
  };
}

/**
 * Cập nhật đồng bộ cấu hình thiệp, lịch trình sự kiện và danh sách QR từ Admin.
 */
export async function updateAdminBundle(payload: {
  config: Omit<WeddingConfig, "id" | "likes_count" | "updated_at">;
  events: WeddingEvent[];
  giftAccounts: GiftAccount[];
}): Promise<WeddingBundle> {
  const now = new Date().toISOString();
  const sb = getSupabaseAdminClient();
  const normalizedEvents = payload.events.map((ev, idx) => ({
    ...ev,
    sort_order: idx + 1,
  }));
  const normalizedGifts = payload.giftAccounts.map((acc, idx) => ({
    ...acc,
    sort_order: idx + 1,
  }));

  if (!sb) {
    const store = await readLocalStore();
    store.config = {
      ...store.config,
      ...payload.config,
      media: normalizeMedia(payload.config.media),
      updated_at: now,
    };
    store.events = normalizedEvents;
    store.giftAccounts = normalizedGifts;
    await writeLocalStore(store);
    return getWeddingBundle();
  }

  // Lưu kèm metadata mở rộng trong JSONB media để tương thích ngược khi bảng Supabase chưa chạy ALTER TABLE
  const {
    ceremony_type: ceremonyType,
    ceremony_events: ceremonyEvents,
    groom_address: groomAddress,
    bride_address: brideAddress,
    ...supabaseConfigPayload
  } = payload.config;
  const mediaWithMeta = {
    ...normalizeMedia(payload.config.media),
    ceremonyType,
    ceremonyEvents,
    groomAddress,
    brideAddress,
  };

  const [cfgRes, evUpsertRes, giftUpsertRes] = await Promise.all([
    sb
      .from("wedding_config")
      .update({
        ...supabaseConfigPayload,
        media: mediaWithMeta,
        updated_at: now,
      })
      .eq("id", "default"),
    sb.from("wedding_events").upsert(normalizedEvents),
    sb.from("gift_accounts").upsert(normalizedGifts),
  ]);

  if (cfgRes.error) {
    throw new Error(`Không thể lưu cấu hình thiệp: ${cfgRes.error.message}`);
  }
  if (evUpsertRes.error) {
    throw new Error(`Không thể lưu lịch trình: ${evUpsertRes.error.message}`);
  }
  if (giftUpsertRes.error) {
    throw new Error(
      `Không thể lưu tài khoản quà mừng: ${giftUpsertRes.error.message}`
    );
  }

  // Đồng bộ xóa các sự kiện đã bị gỡ khỏi danh sách trong Admin
  const { data: existingEventRows, error: listEvErr } = await sb
    .from("wedding_events")
    .select("id");
  if (listEvErr) {
    throw new Error(
      `Không thể kiểm tra danh sách sự kiện cũ: ${listEvErr.message}`
    );
  }

  const incomingEventIds = new Set(normalizedEvents.map((ev) => ev.id));
  const removedEventIds = (existingEventRows ?? [])
    .map((row) => String(row.id))
    .filter((id) => !incomingEventIds.has(id));

  if (removedEventIds.length > 0) {
    const { error: delEvErr } = await sb
      .from("wedding_events")
      .delete()
      .in("id", removedEventIds);
    if (delEvErr) {
      throw new Error(`Không thể xóa sự kiện đã gỡ: ${delEvErr.message}`);
    }
  }

  return getWeddingBundle();
}

/**
 * Thêm bản ghi xác nhận tham dự (RSVP) mới.
 */
export async function addRsvp(input: {
  guest_name: string;
  attending: boolean;
  guest_count: number;
  guest_side: GuestSide;
  message: string;
}): Promise<RsvpEntry> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    const entry: RsvpEntry = {
      id: crypto.randomUUID(),
      ...input,
      created_at: new Date().toISOString(),
    };
    store.rsvps.unshift(entry);
    await writeLocalStore(store);
    return entry;
  }

  const { data, error } = await sb
    .from("rsvps")
    .insert(input)
    .select("*")
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Không thể lưu xác nhận tham dự");
  }
  return data as RsvpEntry;
}

/**
 * Lấy danh sách tất cả RSVP (mới nhất lên đầu) cho Admin.
 */
export async function listRsvps(): Promise<RsvpEntry[]> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    return [...store.rsvps].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }

  const { data, error } = await sb
    .from("rsvps")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as RsvpEntry[]) ?? [];
}

/**
 * Xóa một bản ghi RSVP theo ID.
 */
export async function deleteRsvp(id: string): Promise<void> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    store.rsvps = store.rsvps.filter((item) => item.id !== id);
    await writeLocalStore(store);
    return;
  }

  const { error } = await sb.from("rsvps").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/**
 * Lấy danh sách lời chúc (có thể bao gồm cả lời chúc đang bị ẩn nếu gọi từ Admin).
 */
export async function listWishes(includeHidden = false): Promise<WishEntry[]> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    return store.wishes
      .filter((w) => includeHidden || w.is_visible)
      .sort((a, b) => b.created_at.localeCompare(a.created_at));
  }

  let query = sb
    .from("wishes")
    .select("*")
    .order("created_at", { ascending: false });
  if (!includeHidden) {
    query = query.eq("is_visible", true);
  }
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data as WishEntry[]) ?? [];
}

/**
 * Thêm một lời chúc phúc mới từ khách mời.
 */
export async function addWish(input: {
  sender_name: string;
  content: string;
}): Promise<WishEntry> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    const entry: WishEntry = {
      id: crypto.randomUUID(),
      sender_name: input.sender_name,
      content: input.content,
      is_visible: true,
      created_at: new Date().toISOString(),
    };
    store.wishes.unshift(entry);
    await writeLocalStore(store);
    return entry;
  }

  const { data, error } = await sb
    .from("wishes")
    .insert({
      sender_name: input.sender_name,
      content: input.content,
      is_visible: true,
    })
    .select("*")
    .single();
  if (error || !data) {
    throw new Error(error?.message || "Không thể gửi lời chúc");
  }
  return data as WishEntry;
}

/**
 * Ẩn hoặc hiện một lời chúc trong Admin.
 */
export async function toggleWishVisibility(
  id: string,
  isVisible: boolean
): Promise<void> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    store.wishes = store.wishes.map((w) =>
      w.id === id ? { ...w, is_visible: isVisible } : w
    );
    await writeLocalStore(store);
    return;
  }

  const { error } = await sb
    .from("wishes")
    .update({ is_visible: isVisible })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

/**
 * Xóa vĩnh viễn một lời chúc theo ID.
 */
export async function deleteWish(id: string): Promise<void> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    store.wishes = store.wishes.filter((w) => w.id !== id);
    await writeLocalStore(store);
    return;
  }

  const { error } = await sb.from("wishes").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/**
 * Tăng bộ đếm thả tim lên 1 đơn vị và trả về tổng số tim mới nhất.
 */
export async function incrementLikes(): Promise<number> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    store.config.likes_count = (store.config.likes_count || 0) + 1;
    await writeLocalStore(store);
    return store.config.likes_count;
  }

  await ensureSupabaseSeeded();
  const { data: current } = await sb
    .from("wedding_config")
    .select("likes_count")
    .eq("id", "default")
    .single();
  const nextLikes = ((current?.likes_count as number) ?? 52) + 1;
  await sb
    .from("wedding_config")
    .update({ likes_count: nextLikes })
    .eq("id", "default");
  return nextLikes;
}

/**
 * Tìm thông tin khách mời theo slug đường dẫn rút gọn /m/[slug].
 */
export async function getGuestLinkBySlug(
  slug: string
): Promise<GuestLink | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    return store.guestLinks.find((g) => g.slug === cleanSlug) ?? null;
  }

  const { data } = await sb
    .from("guest_links")
    .select("*")
    .eq("slug", cleanSlug)
    .maybeSingle();
  return (data as GuestLink) ?? null;
}

/**
 * Lấy danh sách tất cả link mời cá nhân hóa trong Admin.
 */
export async function listGuestLinks(): Promise<GuestLink[]> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    return [...store.guestLinks].sort((a, b) =>
      b.created_at.localeCompare(a.created_at)
    );
  }

  const { data, error } = await sb
    .from("guest_links")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data as GuestLink[]) ?? [];
}

/**
 * Tạo hàng loạt link mời cá nhân hóa từ danh sách tên (mỗi dòng 1 khách), tự chống trùng slug.
 */
export async function addGuestLinksBulk(
  names: string[],
  guestSide: GuestSide
): Promise<GuestLink[]> {
  const cleanedNames = names
    .map((n) => n.trim())
    .filter((n) => n.length > 0)
    .slice(0, 100);

  if (cleanedNames.length === 0) return [];

  const existing = await listGuestLinks();
  const usedSlugs = new Set(existing.map((g) => g.slug));

  const newItems: GuestLink[] = [];
  const now = new Date().toISOString();

  for (const name of cleanedNames) {
    const base = slugifyVietnamese(name);
    let candidate = base;
    let suffix = 2;
    while (usedSlugs.has(candidate)) {
      candidate = `${base}-${suffix}`;
      suffix += 1;
    }
    usedSlugs.add(candidate);
    newItems.push({
      id: crypto.randomUUID(),
      slug: candidate,
      guest_name: name,
      guest_side: guestSide,
      created_at: now,
    });
  }

  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    store.guestLinks = [...newItems, ...store.guestLinks];
    await writeLocalStore(store);
    return newItems;
  }

  const { data, error } = await sb
    .from("guest_links")
    .insert(
      newItems.map((item) => ({
        slug: item.slug,
        guest_name: item.guest_name,
        guest_side: item.guest_side,
      }))
    )
    .select("*");
  if (error) throw new Error(error.message);
  return (data as GuestLink[]) ?? newItems;
}

/**
 * Xóa một link mời theo ID.
 */
export async function deleteGuestLink(id: string): Promise<void> {
  const sb = getSupabaseAdminClient();
  if (!sb) {
    const store = await readLocalStore();
    store.guestLinks = store.guestLinks.filter((g) => g.id !== id);
    await writeLocalStore(store);
    return;
  }

  const { error } = await sb.from("guest_links").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

/**
 * Lưu tệp ảnh hoặc nhạc MP3 tải lên từ Admin vào Supabase Storage hoặc thư mục cục bộ data/uploads.
 * @returns Đường dẫn URL công khai để gán trực tiếp vào cấu hình thiệp.
 */
export async function uploadMediaFile(params: {
  buffer: Buffer;
  contentType: string;
  extension: string;
  folder: string;
}): Promise<string> {
  const safeFolder = params.folder.replace(/[^a-z0-9-_]/gi, "") || "general";
  const fileName = `${safeFolder}-${crypto.randomUUID()}.${params.extension}`;

  const sb = getSupabaseAdminClient();
  if (!sb) {
    await fs.mkdir(LOCAL_UPLOADS_DIR, { recursive: true });
    const targetPath = path.join(LOCAL_UPLOADS_DIR, fileName);
    await fs.writeFile(targetPath, params.buffer);
    return `/api/media/${fileName}`;
  }

  const storagePath = `${safeFolder}/${fileName}`;
  const { error } = await sb.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .upload(storagePath, params.buffer, {
      contentType: params.contentType,
      upsert: false,
    });

  if (error) {
    throw new Error(`Upload Supabase Storage thất bại: ${error.message}`);
  }

  const { data } = sb.storage
    .from(SUPABASE_MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  return data.publicUrl;
}
