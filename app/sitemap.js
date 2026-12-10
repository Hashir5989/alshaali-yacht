import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { newsArticles } from "@/data/news";
import { getSiteUrl } from "@/lib/cms/seo";
import { isValidPublicCmsSlug } from "@/lib/cms/pages";

export const dynamic = "force-dynamic";

const STATIC_PUBLIC_ROUTES = [
  { path: "/news", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "yearly", priority: 0.8 },
  { path: "/asmaraty", changeFrequency: "monthly", priority: 0.8 },
  { path: "/glory", changeFrequency: "monthly", priority: 0.8 },
  { path: "/faqs", changeFrequency: "monthly", priority: 0.6 },
  { path: "/yachts", changeFrequency: "weekly", priority: 0.9 },
  { path: "/projects", changeFrequency: "monthly", priority: 0.8 },
  { path: "/new-build", changeFrequency: "monthly", priority: 0.8 },
  { path: "/refit", changeFrequency: "monthly", priority: 0.8 },
  { path: "/careers", changeFrequency: "monthly", priority: 0.6 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.7 },
  { path: "/impressum", changeFrequency: "yearly", priority: 0.3 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/disclaimer", changeFrequency: "yearly", priority: 0.3 },
];

const STATIC_YACHT_CATEGORY_ROUTES = [
  "as-series",
  "glory-series",
  "worrior-series",
  "dolphin-series",
  "shark-series",
  "canary-series",
  "ferry-series",
  "speed-boat-series",
];

const getCachedSitemapRecords = unstable_cache(
  async () => {
    const [homepage, dbPages, dbArticles] = await Promise.all([
      prisma.page.findFirst({
        where: { isHomepage: true, status: "PUBLISHED" },
        select: {
          updatedAt: true,
          seoMetadata: {
            select: { includeInSitemap: true, robotsIndex: true },
          },
        },
      }),
      prisma.page.findMany({
        where: { isHomepage: false, status: "PUBLISHED" },
        select: {
          slug: true,
          updatedAt: true,
          publishedAt: true,
          seoMetadata: {
            select: { includeInSitemap: true, robotsIndex: true },
          },
        },
      }),
      prisma.journalArticle.findMany({
        where: { status: "PUBLISHED" },
        orderBy: [{ sortOrder: "asc" }, { publishedAt: "desc" }],
        select: {
          slug: true,
          updatedAt: true,
          publishedAt: true,
        },
      }),
    ]);

    return { homepage, dbPages, dbArticles };
  },
  ["public-sitemap-records"],
  {
    revalidate: 60,
    tags: ["sitemap"],
  }
);

export default async function sitemap() {
  const baseUrl = getSiteUrl();
  const entries = new Map();

  const addEntry = (routePath, opts = {}) => {
    const cleanPath = routePath === "/" ? "" : routePath;
    const url = `${baseUrl}${cleanPath}`;
    if (!entries.has(url)) {
      entries.set(url, {
        url,
        lastModified: opts.lastModified || undefined,
        changeFrequency: opts.changeFrequency || "weekly",
        priority: typeof opts.priority === "number" ? opts.priority : 0.7,
      });
    }
  };

  let homepageIncluded = true;
  let homepageUpdatedAt = null;
  let cmsPages = [];
  let journalArticles = [];

  try {
    const { homepage, dbPages, dbArticles } = await getCachedSitemapRecords();

    if (homepage) {
      homepageUpdatedAt = homepage.updatedAt;
      if (
        homepage.seoMetadata?.includeInSitemap === false ||
        homepage.seoMetadata?.robotsIndex === false
      ) {
        homepageIncluded = false;
      }
    }

    cmsPages = dbPages;
    journalArticles = dbArticles;
  } catch {
    journalArticles = newsArticles.map((a) => ({
      slug: a.slug,
      updatedAt: null,
      publishedAt: null,
    }));
  }

  if (homepageIncluded) {
    addEntry("/", {
      lastModified: homepageUpdatedAt || undefined,
      changeFrequency: "weekly",
      priority: 1.0,
    });
  }

  for (const route of STATIC_PUBLIC_ROUTES) {
    addEntry(route.path, {
      changeFrequency: route.changeFrequency,
      priority: route.priority,
    });
  }

  for (const slug of STATIC_YACHT_CATEGORY_ROUTES) {
    addEntry(`/yacht-categories/${slug}`, {
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const page of cmsPages) {
    if (!isValidPublicCmsSlug(page.slug)) continue;
    if (page.seoMetadata?.includeInSitemap === false) continue;
    if (page.seoMetadata?.robotsIndex === false) continue;

    addEntry(`/${page.slug}`, {
      lastModified: page.updatedAt || page.publishedAt || undefined,
      changeFrequency: "weekly",
      priority: 0.75,
    });
  }

  for (const article of journalArticles) {
    if (!article.slug) continue;
    addEntry(`/news/${article.slug}`, {
      lastModified: article.updatedAt || article.publishedAt || undefined,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  return Array.from(entries.values());
}
