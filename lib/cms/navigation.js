import prisma from "@/lib/prisma";
import { resolvePublicNavigationItem } from "./navigationDestinations";

export const NAVIGATION_SETTING_KEY = "navigation";

export const MENU_LOCATIONS = [
  "HEADER",
  "FOOTER_NAV",
  "FOOTER_BRANDS",
  "FOOTER_CONTACT",
];

/**
 * Validates and sanitizes navigation destination URLs.
 * Rejects javascript:, data:, vbscript:, protocol-relative //, and malformed URIs.
 */
export function sanitizeNavHref(rawHref) {
  if (typeof rawHref !== "string") return null;
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.length > 500) return null;

  // Reject control characters or leading/embedded whitespace before scheme
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return null;

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return null;
    return trimmed;
  }

  if (trimmed.startsWith("#")) {
    return trimmed.length > 1 ? trimmed : null;
  }

  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith("https://") ||
    lower.startsWith("http://") ||
    lower.startsWith("mailto:") ||
    lower.startsWith("tel:")
  ) {
    try {
      if (lower.startsWith("http://") || lower.startsWith("https://")) {
        const parsed = new URL(trimmed);
        if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
          return null;
        }
      }
      return trimmed;
    } catch {
      return null;
    }
  }

  return null;
}

export function sanitizeMediaUrl(rawUrl, fallback = null) {
  if (typeof rawUrl !== "string") return fallback;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.length > 500) return fallback;
  if (/[\u0000-\u001F\u007F]/.test(trimmed)) return fallback;

  if (trimmed.startsWith("/")) {
    if (trimmed.startsWith("//") || trimmed.startsWith("/\\")) return fallback;
    return trimmed;
  }

  const lower = trimmed.toLowerCase();
  if (lower.startsWith("https://") || lower.startsWith("http://")) {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === "http:" || parsed.protocol === "https:") {
        return trimmed;
      }
    } catch {
      return fallback;
    }
  }

  return fallback;
}

function serializeRawItem(item) {
  let computedHref = item.href || null;
  if (item.page && !computedHref) {
    computedHref = item.page.isHomepage ? "/" : `/${item.page.slug}`;
  }

  return {
    id: item.id,
    parentId: item.parentId || null,
    pageId: item.pageId || null,
    pageStatus: item.page?.status || null,
    seedKey: item.seedKey || null,
    label: item.label,
    href: computedHref,
    actionType: item.actionType || "LINK",
    modalTarget: item.modalTarget || null,
    description: item.description || null,
    badge: item.badge || null,
    iconName: item.iconName || null,
    logoUrl: item.logoMedia?.url || null,
    logoAlt: item.logoMedia?.altText || item.label || null,
    sortOrder: typeof item.sortOrder === "number" ? item.sortOrder : 0,
    isEnabled: item.isEnabled !== false,
    showOnDesktop: item.showOnDesktop !== false,
    showOnMobile: item.showOnMobile !== false,
    openInNewTab: item.openInNewTab === true,
  };
}

/**
 * Builds a deterministic, complete JSON snapshot of all 4 CMS navigation menus
 * directly from NavigationMenu & NavigationItem tables.
 */
export async function buildRawNavigationSnapshot(db = prisma) {
  const menus = await db.navigationMenu.findMany({
    where: { location: { in: MENU_LOCATIONS } },
    orderBy: { location: "asc" },
    include: {
      items: {
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
        include: {
          page: { select: { id: true, slug: true, isHomepage: true, status: true } },
          logoMedia: { select: { id: true, url: true, altText: true } },
        },
      },
    },
  });

  const byLocation = {};
  for (const loc of MENU_LOCATIONS) {
    byLocation[loc] = [];
  }
  for (const menu of menus) {
    byLocation[menu.location] = (menu.items || []).map(serializeRawItem);
  }
  return byLocation;
}

/**
 * Ensures WebsiteSetting("navigation") exists before a draft edit mutates
 * navigation_items so publishedValue stays anchored to pre-edit state until
 * the administrator explicitly clicks Publish Navigation.
 */
export async function ensureNavigationPublishBaseline(userId, tx = prisma) {
  const existing = await tx.websiteSetting.findUnique({
    where: { key: NAVIGATION_SETTING_KEY },
    select: { id: true },
  });
  if (existing) return existing;

  const baselineSnapshot = await buildRawNavigationSnapshot(tx);
  return tx.websiteSetting.create({
    data: {
      key: NAVIGATION_SETTING_KEY,
      draftValue: baselineSnapshot,
      publishedValue: baselineSnapshot,
      updatedById: userId || null,
    },
  });
}

/**
 * Updates WebsiteSetting("navigation").draftValue after navigation_items edits
 * without modifying publishedValue.
 */
export async function syncNavigationDraftSnapshot(userId, tx = prisma) {
  const draftSnapshot = await buildRawNavigationSnapshot(tx);
  const existing = await tx.websiteSetting.findUnique({
    where: { key: NAVIGATION_SETTING_KEY },
    select: { id: true },
  });

  if (!existing) {
    return tx.websiteSetting.create({
      data: {
        key: NAVIGATION_SETTING_KEY,
        draftValue: draftSnapshot,
        publishedValue: draftSnapshot,
        updatedById: userId || null,
      },
    });
  }

  return tx.websiteSetting.update({
    where: { key: NAVIGATION_SETTING_KEY },
    data: {
      draftValue: draftSnapshot,
      updatedById: userId || null,
    },
  });
}

function normalizePublishedItem(rawItem, publishedPageMap) {
  if (!rawItem || typeof rawItem !== "object") return null;
  if (rawItem.isEnabled === false) return null;

  const resolvedItem = resolvePublicNavigationItem(rawItem);
  const label = typeof resolvedItem.label === "string" ? resolvedItem.label.trim() : "";
  if (!label) return null;

  // Hide navigation entries linked to an unpublished or deleted CMS page
  if (resolvedItem.pageId) {
    const linkedPage = publishedPageMap.get(resolvedItem.pageId);
    if (!linkedPage) return null;
  }

  const actionType =
    resolvedItem.actionType === "LINK" ||
    resolvedItem.actionType === "MODAL" ||
    resolvedItem.actionType === "ANCHOR"
      ? resolvedItem.actionType
      : "LINK";

  let href = sanitizeNavHref(resolvedItem.href);
  if (!href && resolvedItem.pageId && publishedPageMap.has(resolvedItem.pageId)) {
    const p = publishedPageMap.get(resolvedItem.pageId);
    href = p.isHomepage ? "/" : `/${p.slug}`;
  }

  if (actionType === "LINK" && !href) return null;
  if (actionType === "ANCHOR" && (!href || !href.includes("#"))) return null;

  const modalTarget =
    typeof resolvedItem.modalTarget === "string" && resolvedItem.modalTarget.trim()
      ? resolvedItem.modalTarget.trim()
      : actionType === "MODAL"
      ? label
      : null;

  return {
    id: String(resolvedItem.id),
    parentId: resolvedItem.parentId ? String(resolvedItem.parentId) : null,
    seedKey: resolvedItem.seedKey ? String(resolvedItem.seedKey) : null,
    label,
    href,
    actionType,
    modalTarget,
    description:
      typeof resolvedItem.description === "string" && resolvedItem.description.trim()
        ? resolvedItem.description.trim()
        : null,
    badge:
      typeof resolvedItem.badge === "string" && resolvedItem.badge.trim()
        ? resolvedItem.badge.trim()
        : null,
    iconName:
      typeof resolvedItem.iconName === "string" && resolvedItem.iconName.trim()
        ? resolvedItem.iconName.trim()
        : null,
    logoUrl: sanitizeMediaUrl(resolvedItem.logoUrl, null),
    logoAlt:
      typeof resolvedItem.logoAlt === "string" && resolvedItem.logoAlt.trim()
        ? resolvedItem.logoAlt.trim()
        : label,
    sortOrder: typeof resolvedItem.sortOrder === "number" ? resolvedItem.sortOrder : 0,
    showOnDesktop: resolvedItem.showOnDesktop !== false,
    showOnMobile: resolvedItem.showOnMobile !== false,
    openInNewTab: resolvedItem.openInNewTab === true,
  };
}

function buildMenuTree(rawList, publishedPageMap) {
  if (!Array.isArray(rawList)) return [];

  const cleanItems = rawList
    .map((item) => normalizePublishedItem(item, publishedPageMap))
    .filter(Boolean)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const childrenByParent = new Map();
  for (const item of cleanItems) {
    if (item.parentId) {
      if (!childrenByParent.has(item.parentId)) {
        childrenByParent.set(item.parentId, []);
      }
      childrenByParent.get(item.parentId).push(item);
    }
  }

  return cleanItems
    .filter((item) => !item.parentId)
    .map((item) => ({
      ...item,
      children: (childrenByParent.get(item.id) || []).sort(
        (a, b) => a.sortOrder - b.sortOrder
      ),
    }));
}

/**
 * Sanitizes a raw navigation snapshot into public-safe nested menus per location.
 */
export function sanitizePublicNavigation(snapshot, publishedPages = []) {
  if (!snapshot || typeof snapshot !== "object") return null;

  const publishedPageMap = new Map(
    publishedPages.map((p) => [
      p.id,
      { id: p.id, slug: p.slug, isHomepage: p.isHomepage },
    ])
  );

  return {
    HEADER: buildMenuTree(snapshot.HEADER, publishedPageMap),
    FOOTER_NAV: buildMenuTree(snapshot.FOOTER_NAV, publishedPageMap),
    FOOTER_BRANDS: buildMenuTree(snapshot.FOOTER_BRANDS, publishedPageMap),
    FOOTER_CONTACT: buildMenuTree(snapshot.FOOTER_CONTACT, publishedPageMap),
  };
}

export async function getNavigationPublishStatus(db = prisma) {
  const [currentSnapshot, setting] = await Promise.all([
    buildRawNavigationSnapshot(db),
    db.websiteSetting.findUnique({
      where: { key: NAVIGATION_SETTING_KEY },
      select: { publishedValue: true, updatedAt: true },
    }),
  ]);

  const hasPublishedSnapshot = Boolean(setting?.publishedValue);
  const hasUnpublishedChanges = hasPublishedSnapshot
    ? JSON.stringify(currentSnapshot) !== JSON.stringify(setting.publishedValue)
    : false;

  return {
    hasPublishedSnapshot,
    hasUnpublishedChanges,
    publishedAt: hasPublishedSnapshot ? setting.updatedAt : null,
  };
}
