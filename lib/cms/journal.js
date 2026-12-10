import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { newsArticles } from "@/data/news";
import { HOMEPAGE_CACHE_TAGS } from "./homepage";

export function getJournalArticleCacheTag(slug) {
  return `journal-article:${String(slug || "").trim().toLowerCase()}`;
}

function mapArticle(row) {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    date: row.dateLabel,
    readTime: row.readTime,
    excerpt: row.excerpt,
    content: row.content,
    image: row.featuredImage?.url || "/media/news/news-asmaraty-speed.jpg",
    imageAlt: row.featuredImage?.altText || row.title,
    publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
    seoTitle: row.seoTitle || null,
    seoDescription: row.seoDescription || null,
    seoKeywords: row.seoKeywords || null,
  };
}

const getCachedJournalList = unstable_cache(
  async () => {
    const rows = await prisma.journalArticle.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        category: true,
        dateLabel: true,
        readTime: true,
        excerpt: true,
        content: true,
        publishedAt: true,
        seoTitle: true,
        seoDescription: true,
        seoKeywords: true,
        featuredImage: {
          select: { url: true, altText: true },
        },
      },
    });

    return rows.map(mapArticle);
  },
  ["public-journal-articles-list"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.JOURNAL],
  }
);

/**
 * Loads all PUBLISHED journal articles for /news listing.
 * Falls back to static newsArticles only if PostgreSQL is unreachable.
 */
export async function getPublishedJournalArticles() {
  try {
    return await getCachedJournalList();
  } catch {
    return newsArticles;
  }
}

/**
 * Loads a single PUBLISHED journal article by slug for /news/[slug].
 * Returns null for draft, unpublished, or non-existent slugs.
 * Falls back to static newsArticles only on database failure.
 */
export async function getPublishedJournalArticleBySlug(slug) {
  if (!slug || typeof slug !== "string") return null;
  const normalized = slug.trim();
  if (!normalized || normalized.length > 160) return null;

  try {
    const loadArticle = unstable_cache(
      async () => {
        const row = await prisma.journalArticle.findFirst({
          where: { slug: normalized, status: "PUBLISHED" },
          select: {
            id: true,
            slug: true,
            title: true,
            category: true,
            dateLabel: true,
            readTime: true,
            excerpt: true,
            content: true,
            publishedAt: true,
            seoTitle: true,
            seoDescription: true,
            seoKeywords: true,
            featuredImage: {
              select: { url: true, altText: true },
            },
          },
        });
        return row ? mapArticle(row) : null;
      },
      ["public-journal-article", normalized],
      {
        revalidate: 60,
        tags: [
          HOMEPAGE_CACHE_TAGS.JOURNAL,
          getJournalArticleCacheTag(normalized),
        ],
      }
    );

    return await loadArticle();
  } catch {
    return newsArticles.find((a) => a.slug === normalized) || null;
  }
}

const getCachedTestimonialsList = unstable_cache(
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
  ["public-testimonials-list"],
  {
    revalidate: 60,
    tags: [HOMEPAGE_CACHE_TAGS.TESTIMONIALS],
  }
);

export async function getPublishedTestimonials() {
  try {
    return await getCachedTestimonialsList();
  } catch {
    return null;
  }
}
