import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { HOMEPAGE_CACHE_TAGS } from "./homepage";

export const RESERVED_PUBLIC_SLUGS = new Set([
  "home",
  "admin",
  "api",
  "_next",
  "assets",
  "media",
  "uploads",
  "careers",
  "contact",
  "disclaimer",
  "impressum",
  "new-build",
  "news",
  "privacy",
  "projects",
  "refit",
  "yachts",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export function getPageCacheTag(slug) {
  return `cms-page:${String(slug || "").trim().toLowerCase()}`;
}

export function isValidPublicCmsSlug(slug) {
  if (typeof slug !== "string") return false;
  const normalized = slug.trim().toLowerCase();
  if (!normalized || normalized.length > 120) return false;
  if (RESERVED_PUBLIC_SLUGS.has(normalized)) return false;
  return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(normalized);
}

const getCachedPublishedPageJournal = unstable_cache(
  async () => {
    const rows = await prisma.journalArticle.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      take: 12,
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        dateLabel: true,
        readTime: true,
        excerpt: true,
        featuredImage: {
          select: { url: true, altText: true },
        },
      },
    });

    return rows.map((row) => ({
      id: row.id,
      slug: row.slug,
      title: row.title,
      category: row.category,
      date: row.dateLabel,
      readTime: row.readTime,
      excerpt: row.excerpt,
      image: row.featuredImage?.url || "/media/news/news-asmaraty-speed.jpg",
      imageAlt: row.featuredImage?.altText || row.title,
    }));
  },
  ["public-cms-page-journal"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.JOURNAL],
  }
);

const getCachedPublishedPageTestimonials = unstable_cache(
  async () => {
    return prisma.testimonial.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        clientType: true,
        vessel: true,
        location: true,
        rating: true,
        iconName: true,
        message: true,
        highlight: true,
      },
    });
  },
  ["public-cms-page-testimonials"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.TESTIMONIALS],
  }
);

async function queryPublishedPageBySlug(normalizedSlug) {
  const page = await prisma.page.findFirst({
    where: {
      slug: normalizedSlug,
      isHomepage: false,
      status: "PUBLISHED",
    },
    select: {
      id: true,
      title: true,
      slug: true,
      template: true,
      publishedAt: true,
      sections: {
        where: {
          isEnabled: true,
          status: "PUBLISHED",
        },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          sectionKey: true,
          sectionType: true,
          sortOrder: true,
          publishedData: true,
        },
      },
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
          ogImageMedia: {
            select: { url: true, altText: true },
          },
        },
      },
    },
  });

  if (!page) return null;

  return {
    ...page,
    sections: page.sections.filter(
      (s) => s.publishedData && typeof s.publishedData === "object"
    ),
  };
}

/**
 * Loads a published non-homepage CMS page by slug using a page-specific cache tag.
 * Returns null if slug is reserved, invalid, unpublished, missing, or DB is unavailable.
 */
export async function getPublishedCmsPageBySlug(slug) {
  if (!isValidPublicCmsSlug(slug)) {
    return null;
  }

  const normalized = slug.trim().toLowerCase();

  try {
    const loadPage = unstable_cache(
      async () => queryPublishedPageBySlug(normalized),
      ["public-cms-page", normalized],
      {
        revalidate: 60,
        tags: [getPageCacheTag(normalized)],
      }
    );

    const page = await loadPage();
    if (!page) return null;

    const needsJournal = page.sections.some(
      (s) => s.sectionType === "JOURNAL_HIGHLIGHTS"
    );
    const needsTestimonials = page.sections.some(
      (s) => s.sectionType === "TESTIMONIALS"
    );

    const [articles, testimonials] = await Promise.all([
      needsJournal ? getCachedPublishedPageJournal() : Promise.resolve(null),
      needsTestimonials
        ? getCachedPublishedPageTestimonials()
        : Promise.resolve(null),
    ]);

    return {
      page,
      articles,
      testimonials,
    };
  } catch (error) {
    console.error(`Failed to load published CMS page "${normalized}".`, error);
    return null;
  }
}
