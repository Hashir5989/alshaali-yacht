import { isSectionCompatibleWithTemplate } from "@/lib/cms/sectionRegistry";
import { validateSectionData } from "@/lib/validators/sections";

export function cloneSectionData(data) {
  if (data === null || data === undefined) return data;
  return JSON.parse(JSON.stringify(data));
}

export function createSectionKey(sectionType, existingSections = []) {
  const base = String(sectionType)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const used = new Set(existingSections.map((section) => section.sectionKey));
  if (!used.has(base)) return base;

  let suffix = 2;
  while (used.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

export function validatePageSectionMutation({
  sectionType,
  template,
  isHomepage,
  draftData,
}) {
  if (isHomepage) {
    return { success: false, error: "The homepage switch must not use generic section mutations." };
  }
  if (!isSectionCompatibleWithTemplate(sectionType, template, false)) {
    return { success: false, error: "This section type is not compatible with the page template." };
  }
  return { success: true, draftData };
}

export function validateOrderedSectionIds(requestedIds, existingIds) {
  if (!Array.isArray(requestedIds)) return false;
  if (requestedIds.length !== existingIds.length) return false;
  const requestedSet = new Set(requestedIds);
  return (
    requestedSet.size === existingIds.length &&
    existingIds.every((id) => requestedSet.has(id))
  );
}

export function buildDraftSectionPatch(existing, payload = {}) {
  let draftData = existing.draftData;

  if (payload.draftData !== undefined) {
    const validation = validateSectionData(
      existing.sectionType,
      payload.draftData
    );
    if (!validation.success) {
      return {
        success: false,
        error: validation.error,
      };
    }
    draftData = validation.data;
  }

  return {
    success: true,
    patch: {
      isEnabled:
        typeof payload.isEnabled === "boolean"
          ? payload.isEnabled
          : existing.isEnabled,
      draftData,
      publishedData: existing.publishedData,
    },
  };
}

export function buildPublishedSectionPatch(section, publishedAt = new Date()) {
  const validation = validateSectionData(section.sectionType, section.draftData);
  if (!validation.success) {
    return {
      success: false,
      error: validation.error,
    };
  }

  return {
    success: true,
    patch: {
      status: "PUBLISHED",
      publishedData: validation.data,
      publishedAt,
    },
  };
}

export function snapshotDeletedPageSection(section) {
  return {
    sectionKey: section.sectionKey,
    sectionType: section.sectionType,
    sortOrder: section.sortOrder,
    isEnabled: section.isEnabled,
    status: section.status,
    draftData: cloneSectionData(section.draftData),
    publishedData: cloneSectionData(section.publishedData),
  };
}
