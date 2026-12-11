import { describe, expect, it } from "vitest";
import {
  buildDraftSectionPatch,
  buildPublishedSectionPatch,
  createSectionKey,
  snapshotDeletedPageSection,
  validateOrderedSectionIds,
  validatePageSectionMutation,
} from "@/lib/cms/pageSections";

describe("generic page section helpers", () => {
  it("generates unique section keys", () => {
    expect(createSectionKey("ABOUT_US", [])).toBe("about-us");
    expect(
      createSectionKey("ABOUT_US", [
        { sectionKey: "about-us" },
        { sectionKey: "about-us-2" },
      ])
    ).toBe("about-us-3");
  });

  it("rejects homepage and incompatible template mutations", () => {
    expect(
      validatePageSectionMutation({
        sectionType: "HERO",
        template: "STANDARD",
        isHomepage: false,
      }).success
    ).toBe(false);

    expect(
      validatePageSectionMutation({
        sectionType: "HERO",
        template: "LANDING",
        isHomepage: false,
      }).success
    ).toBe(true);

    expect(
      validatePageSectionMutation({
        sectionType: "ABOUT_US",
        template: "STANDARD",
        isHomepage: true,
      }).success
    ).toBe(false);
  });

  it("validates draft data without replacing publishedData", () => {
    const existing = {
      sectionType: "TESTIMONIALS",
      isEnabled: true,
      draftData: { title: "Old draft" },
      publishedData: { title: "Live content" },
    };
    const validDraft = {
      tagline: "Owner Feedback",
      title: "New draft",
      subtitle: "Owner testimonials",
      verifiedBadgeLabel: "Verified",
      milestoneLabel: "Milestone",
      autoplayDurationMs: 5000,
    };

    const result = buildDraftSectionPatch(existing, {
      draftData: validDraft,
      isEnabled: false,
    });

    expect(result.success).toBe(true);
    expect(result.patch.draftData.title).toBe("New draft");
    expect(result.patch.isEnabled).toBe(false);
    expect(result.patch.publishedData).toEqual({ title: "Live content" });
  });

  it("keeps the published About timeline unchanged while editing its draft", () => {
    const publishedData = {
      layout: "TIMELINE",
      title: "Verified heritage",
      items: [{ year: "1979", label: "Established" }],
    };
    const result = buildDraftSectionPatch(
      {
        sectionType: "ABOUT_EDITORIAL",
        isEnabled: true,
        draftData: publishedData,
        publishedData,
      },
      {
        draftData: {
          layout: "TIMELINE",
          title: "Updated heritage draft",
          items: [{ year: "1979", label: "Established" }],
        },
      }
    );

    expect(result.success).toBe(true);
    expect(result.patch.draftData.title).toBe("Updated heritage draft");
    expect(result.patch.publishedData).toEqual(publishedData);
  });

  it("rejects invalid draft section data", () => {
    const result = buildDraftSectionPatch(
      {
        sectionType: "TESTIMONIALS",
        isEnabled: true,
        draftData: {},
        publishedData: { title: "Live content" },
      },
      { draftData: { title: "" } }
    );
    expect(result.success).toBe(false);
  });

  it("publishes validated draft data without mutating the existing section", () => {
    const section = {
      sectionType: "ABOUT_EDITORIAL",
      status: "PUBLISHED",
      draftData: {
        layout: "HERO",
        title: "About Al Shaali Marine",
        sourceUrl: "https://alshaalimarine.com/about/",
      },
      publishedData: { layout: "HERO", title: "Published title" },
    };

    const result = buildPublishedSectionPatch(
      section,
      new Date("2026-12-13T00:00:00.000Z")
    );

    expect(result.success).toBe(true);
    expect(result.patch.status).toBe("PUBLISHED");
    expect(result.patch.publishedData).toEqual(section.draftData);
    expect(section.publishedData.title).toBe("Published title");
  });

  it("rejects invalid section drafts during publish", () => {
    const result = buildPublishedSectionPatch({
      sectionType: "ABOUT_EDITORIAL",
      draftData: { layout: "HERO", title: "" },
    });

    expect(result.success).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it("requires every section exactly once for reorder", () => {
    expect(validateOrderedSectionIds(["a", "b"], ["a", "b"])).toBe(true);
    expect(validateOrderedSectionIds(["a", "a"], ["a", "b"])).toBe(false);
    expect(validateOrderedSectionIds(["a"], ["a", "b"])).toBe(false);
  });

  it("creates recoverable delete snapshots", () => {
    const snapshot = snapshotDeletedPageSection({
      sectionKey: "about-us",
      sectionType: "ABOUT_US",
      sortOrder: 3,
      isEnabled: true,
      status: "PUBLISHED",
      draftData: { title: "Draft" },
      publishedData: { title: "Live" },
    });

    expect(snapshot.sectionKey).toBe("about-us");
    expect(snapshot.draftData).toEqual({ title: "Draft" });
    expect(snapshot.publishedData).toEqual({ title: "Live" });
  });
});
