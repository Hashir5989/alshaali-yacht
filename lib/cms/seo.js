import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { HOMEPAGE_CACHE_TAGS } from "./homepage";

export const DEFAULT_SITE_URL = "https://alshaalimarine.com";

export function getSiteUrl() {
  const candidates = [
    process.env.NEXT_PUBLIC_SITE_URL,
    process.env.SITE_URL,
  ];
  for (const raw of candidates) {
    if (typeof raw === "string") {
      const trimmed = raw.trim().replace(/\/+$/, "");
      if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
        try {
          new URL(trimmed);
          return trimmed;
        } catch {
          // ignore malformed env URL
        }
      }
    }
  }
  return DEFAULT_SITE_URL;
}

export function toAbsoluteUrl(pathOrUrl) {
  const base = getSiteUrl();
  if (!pathOrUrl || typeof pathOrUrl !== "string") return base;
  const trimmed = pathOrUrl.trim();
  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }
  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  return `${base}${normalizedPath}`;
}

export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export const FALLBACK_HOMEPAGE_SEO = {
  metaTitle: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1965",
  metaDescription:
    "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1965.",
  metaKeywords:
    "Al Shaali Marine, AS Marine, superyachts UAE, Dubai yacht builder, Ajman shipyard, AS 130, AS 100, luxury yachts, yacht refit UAE",
  canonicalUrl: null,
  ogTitle: "Al Shaali Marine | Luxury Superyachts & Shipyard UAE · Est. 1965",
  ogDescription:
    "Official Al Shaali Marine shipyard group portal. Pioneers of Arabian luxury superyachts, AS 130 tri-deck builds, offshore cruisers, and Ajman drydock refits since 1965.",
  ogImageUrl: "/assets/al-shaali-logo.png",
  ogImageAlt: "Al Shaali Marine",
  robotsIndex: true,
  robotsFollow: true,
  includeInSitemap: true,
};

const getCachedHomepageSeo = unstable_cache(
  async () => {
    const homepage = await prisma.page.findFirst({
      where: { isHomepage: true, status: "PUBLISHED" },
      select: {
        seoMetadata: {
          select: {
            metaTitle: true,
            metaDescription: true,
            metaKeywords: true,
            canonicalUrl: true,
            ogTitle: true,
            ogDescription: true,
            robotsIndex: true,
            robotsFollow: true,
            includeInSitemap: true,
            ogImageMedia: {
              select: { url: true, altText: true },
            },
          },
        },
      },
    });

    const seo = homepage?.seoMetadata;
    if (!seo) return FALLBACK_HOMEPAGE_SEO;

    return {
      metaTitle: seo.metaTitle || FALLBACK_HOMEPAGE_SEO.metaTitle,
      metaDescription: seo.metaDescription || FALLBACK_HOMEPAGE_SEO.metaDescription,
      metaKeywords: seo.metaKeywords || FALLBACK_HOMEPAGE_SEO.metaKeywords,
      canonicalUrl: seo.canonicalUrl || null,
      ogTitle: seo.ogTitle || seo.metaTitle || FALLBACK_HOMEPAGE_SEO.ogTitle,
      ogDescription:
        seo.ogDescription ||
        seo.metaDescription ||
        FALLBACK_HOMEPAGE_SEO.ogDescription,
      ogImageUrl:
        seo.ogImageMedia?.url || FALLBACK_HOMEPAGE_SEO.ogImageUrl,
      ogImageAlt:
        seo.ogImageMedia?.altText || FALLBACK_HOMEPAGE_SEO.ogImageAlt,
      robotsIndex: seo.robotsIndex !== false,
      robotsFollow: seo.robotsFollow !== false,
      includeInSitemap: seo.includeInSitemap !== false,
    };
  },
  ["public-homepage-seo"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.HOMEPAGE, "homepage-seo"],
  }
);

export async function getPublishedHomepageSeo() {
  try {
    return await getCachedHomepageSeo();
  } catch {
    return FALLBACK_HOMEPAGE_SEO;
  }
}
