import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { InvitationShell } from "@/components/invitation/InvitationShell";
import { resolveCeremonyType } from "@/lib/ceremony";
import { buildOgImageUrl } from "@/lib/og-image";
import { getGuestLinkBySlug, getWeddingBundle } from "@/lib/repository";

export const dynamic = "force-dynamic";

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

/**
 * Sinh thẻ OG Meta riêng cho từng link khách mời /m/[slug] được lưu trong Admin.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [guest, { config }, origin] = await Promise.all([
    getGuestLinkBySlug(slug),
    getWeddingBundle(),
    resolveSiteOrigin(),
  ]);

  const guestName = guest?.guest_name || "Quý Khách";
  const title = config.og_title_template
    .replace(/\{guest\}/g, guestName)
    .replace(/\{groom\}/g, config.groom_name)
    .replace(/\{bride\}/g, config.bride_name);

  const ogImageUrl = buildOgImageUrl(
    origin,
    config.media.ogImage || config.media.envelopeLeft,
    config.updated_at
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
          type: "image/jpeg",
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
 * Đường dẫn rút gọn cá nhân hóa (/m/anh-nam) tra cứu khách mời từ CSDL, hỗ trợ ?le=... ghi đè loại hôn lễ.
 */
export default async function PersonalizedGuestPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ le?: string | string[]; type?: string | string[] }>;
}) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const [guest, bundle] = await Promise.all([
    getGuestLinkBySlug(slug),
    getWeddingBundle(),
  ]);

  if (!guest) {
    notFound();
  }

  const ceremonyType = resolveCeremonyType(
    query.le ?? query.type,
    bundle.config.ceremony_type
  );

  return (
    <InvitationShell
      bundle={bundle}
      guestName={guest.guest_name}
      defaultGuestSide={guest.guest_side}
      ceremonyType={ceremonyType}
    />
  );
}
