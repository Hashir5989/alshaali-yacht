import prisma from "@/lib/prisma";

/**
 * Strips internal storageKey so server filesystem structure is never exposed to clients.
 */
export function serializeMedia(media) {
  if (!media) return null;
  return {
    id: media.id,
    filename: media.filename,
    originalName: media.originalName,
    mimeType: media.mimeType,
    mediaType: media.mediaType,
    sizeBytes: media.sizeBytes,
    url: media.url,
    storageProvider: media.storageProvider,
    altText: media.altText,
    title: media.title,
    width: media.width,
    height: media.height,
    createdAt: media.createdAt,
    updatedAt: media.updatedAt,
    uploadedBy: media.uploadedBy
      ? { id: media.uploadedBy.id, name: media.uploadedBy.name }
      : null,
  };
}

function jsonContainsString(value, target) {
  if (typeof value === "string") {
    return value === target;
  }
  if (Array.isArray(value)) {
    return value.some((item) => jsonContainsString(item, target));
  }
  if (value && typeof value === "object") {
    return Object.values(value).some((v) => jsonContainsString(v, target));
  }
  return false;
}

function replaceStringInJson(value, oldStr, newStr) {
  if (typeof value === "string") {
    return value === oldStr ? { changed: true, value: newStr } : { changed: false, value };
  }
  if (Array.isArray(value)) {
    let anyChanged = false;
    const next = value.map((item) => {
      const res = replaceStringInJson(item, oldStr, newStr);
      if (res.changed) anyChanged = true;
      return res.value;
    });
    return { changed: anyChanged, value: anyChanged ? next : value };
  }
  if (value && typeof value === "object") {
    let anyChanged = false;
    const next = {};
    for (const [k, v] of Object.entries(value)) {
      const res = replaceStringInJson(v, oldStr, newStr);
      if (res.changed) anyChanged = true;
      next[k] = res.value;
    }
    return { changed: anyChanged, value: anyChanged ? next : value };
  }
  return { changed: false, value };
}

export async function findMediaReferences(media) {
  const [navItems, seoItems, articles, sections, settings] = await Promise.all([
    prisma.navigationItem.findMany({
      where: { logoMediaId: media.id },
      select: { id: true, label: true },
    }),
    prisma.seoMetadata.findMany({
      where: { ogImageMediaId: media.id },
      select: { id: true, page: { select: { title: true, slug: true } } },
    }),
    prisma.journalArticle.findMany({
      where: { featuredImageId: media.id },
      select: { id: true, title: true, slug: true },
    }),
    prisma.pageSection.findMany({
      select: {
        id: true,
        sectionKey: true,
        draftData: true,
        publishedData: true,
        page: { select: { title: true, slug: true } },
      },
    }),
    prisma.websiteSetting.findMany({
      select: { id: true, key: true, draftValue: true, publishedValue: true },
    }),
  ]);

  const references = [];

  for (const item of navItems) {
    references.push({ type: "NavigationItem", id: item.id, label: `Navigation: ${item.label}` });
  }
  for (const seo of seoItems) {
    references.push({
      type: "SeoMetadata",
      id: seo.id,
      label: `SEO OG Image: ${seo.page?.title || seo.page?.slug || seo.id}`,
    });
  }
  for (const art of articles) {
    references.push({
      type: "JournalArticle",
      id: art.id,
      label: `Journal: ${art.title}`,
    });
  }
  for (const sec of sections) {
    if (
      jsonContainsString(sec.draftData, media.url) ||
      jsonContainsString(sec.publishedData, media.url)
    ) {
      references.push({
        type: "PageSection",
        id: sec.id,
        label: `Section (${sec.page?.slug || "page"}): ${sec.sectionKey}`,
      });
    }
  }
  for (const setting of settings) {
    if (
      jsonContainsString(setting.draftValue, media.url) ||
      jsonContainsString(setting.publishedValue, media.url)
    ) {
      references.push({
        type: "WebsiteSetting",
        id: setting.id,
        label: `Setting: ${setting.key}`,
      });
    }
  }

  return references;
}

export async function updateMediaUrlReferences(tx, oldUrl, newUrl) {
  if (!oldUrl || !newUrl || oldUrl === newUrl) return;

  const sections = await tx.pageSection.findMany({
    select: { id: true, draftData: true, publishedData: true },
  });

  for (const sec of sections) {
    const draftRes = replaceStringInJson(sec.draftData, oldUrl, newUrl);
    const pubRes = replaceStringInJson(sec.publishedData, oldUrl, newUrl);
    if (draftRes.changed || pubRes.changed) {
      await tx.pageSection.update({
        where: { id: sec.id },
        data: {
          ...(draftRes.changed ? { draftData: draftRes.value } : {}),
          ...(pubRes.changed ? { publishedData: pubRes.value } : {}),
        },
      });
    }
  }

  const settings = await tx.websiteSetting.findMany({
    select: { id: true, draftValue: true, publishedValue: true },
  });

  for (const setting of settings) {
    const draftRes = replaceStringInJson(setting.draftValue, oldUrl, newUrl);
    const pubRes = replaceStringInJson(setting.publishedValue, oldUrl, newUrl);
    if (draftRes.changed || pubRes.changed) {
      await tx.websiteSetting.update({
        where: { id: setting.id },
        data: {
          ...(draftRes.changed ? { draftValue: draftRes.value } : {}),
          ...(pubRes.changed ? { publishedValue: pubRes.value } : {}),
        },
      });
    }
  }
}
