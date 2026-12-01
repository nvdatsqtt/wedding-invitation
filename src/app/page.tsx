import type { Metadata } from "next";
import { headers } from "next/headers";
import { InvitationShell } from "@/components/invitation/InvitationShell";
import { getWeddingBundle } from "@/lib/repository";

export const dynamic = "force-dynamic";

function resolveGuestName(rawTo: string | string[] | undefined): string {
  const val = Array.isArray(rawTo) ? rawTo[0] : rawTo;
  const trimmed = (val || "").trim();
  return trimmed.length > 0 ? trimmed.slice(0, 60) : "Quý Khách";
}

async function resolveSiteOrigin(): Promise<string> {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl && /^https?:\/\//i.test(envUrl)) {
    return envUrl.replace(/\/$/, "");
  }
  const reqHeaders = await headers();
  const host = reqHeaders.get("x-forwarded-host") || reqHeaders.get("host");
  const proto = reqHeaders.get("x-forwarded-proto") || "http";
  return host ? `${proto}://${host}` : "http://localhost:3003";
}

function toAbsoluteUrl(urlOrPath: string, origin: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  return `${origin}${urlOrPath.startsWith("/") ? "" : "/"}${urlOrPath}`;
}

/**
 * Sinh thẻ OG Meta động cá nhân hóa theo tên khách mời (?to=...) để hiển thị đẹp khi gửi qua Zalo/Messenger.
 */
export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}): Promise<Metadata> {
  const params = await searchParams;
  const guestName = resolveGuestName(params.to);
  const [{ config }, origin] = await Promise.all([
    getWeddingBundle(),
    resolveSiteOrigin(),
  ]);

  const title = config.og_title_template
    .replace(/\{guest\}/g, guestName)
    .replace(/\{groom\}/g, config.groom_name)
    .replace(/\{bride\}/g, config.bride_name);

  const ogImageUrl = toAbsoluteUrl(
    config.media.ogImage || config.media.envelopeLeft,
    origin
  );

  return {
    title,
    description: config.og_description,
    openGraph: {
      title,
      description: config.og_description,
      type: "website",
      locale: "vi_VN",
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: `${config.groom_name} & ${config.bride_name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: config.og_description,
      images: [ogImageUrl],
    },
  };
}

/**
 * Trang chủ hiển thị thiệp cưới hoàn chỉnh với tên khách mời lấy từ tham số URL (?to=...).
 */
export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string | string[] }>;
}) {
  const params = await searchParams;
  const guestName = resolveGuestName(params.to);
  const bundle = await getWeddingBundle();

  return <InvitationShell bundle={bundle} guestName={guestName} />;
}
