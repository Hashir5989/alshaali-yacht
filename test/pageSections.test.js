import { describe, expect, it } from "vitest";
import {
  buildDraftSectionPatch,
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
