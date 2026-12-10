import { revalidatePath, revalidateTag } from "next/cache";
import { HOMEPAGE_CACHE_TAGS } from "./homepage";
import { SITE_CACHE_TAGS } from "./site";
import { getPageCacheTag } from "./pages";

export function revalidateHomepageTags(tags = []) {
  try {
    revalidateTag(HOMEPAGE_CACHE_TAGS.HOMEPAGE);
    for (const tag of tags) {
      revalidateTag(tag);
    }
    revalidatePath("/");
    revalidateTag("sitemap");
    revalidatePath("/sitemap.xml");
  } catch {
    // Ignore outside Next.js request lifecycle
  }
}

export function revalidateJournalTags(slugs = []) {
  try {
    revalidateTag(HOMEPAGE_CACHE_TAGS.HOMEPAGE);
    revalidateTag(HOMEPAGE_CACHE_TAGS.JOURNAL);
    revalidatePath("/");
    revalidatePath("/news");
    revalidateTag("sitemap");
    revalidatePath("/sitemap.xml");
    for (const slug of slugs) {
      if (typeof slug === "string" && slug.trim()) {
        const clean = slug.trim().toLowerCase();
        revalidateTag(`journal-article:${clean}`);
        revalidatePath(`/news/${clean}`);
      }
    }
  } catch {
    // Ignore outside Next.js request lifecycle
  }
}

export function revalidateCmsPageTag(slug) {
  if (!slug || typeof slug !== "string") return;
  const normalized = slug.trim().toLowerCase();
  if (!normalized) return;
  try {
    revalidateTag(getPageCacheTag(normalized));
    revalidatePath(`/${normalized}`);
    revalidateTag("sitemap");
    revalidatePath("/sitemap.xml");
  } catch {
    // Ignore outside Next.js request lifecycle
  }
}

export function revalidateSiteChromeTags(tags = []) {
  try {
    revalidateTag(SITE_CACHE_TAGS.SITE_CHROME);
    for (const tag of tags) {
      revalidateTag(tag);
    }
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside Next.js request lifecycle
  }
}
