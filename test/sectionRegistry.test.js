import { describe, expect, it } from "vitest";
import { SECTION_SCHEMAS } from "@/lib/validators/sections";
import {
  getCompatibleSectionTypes,
  getSectionRegistryEntry,
  isSectionCompatibleWithTemplate,
  REGISTERED_SECTION_TYPES,
  SECTION_REGISTRY,
  validateRegisteredSectionData,
} from "@/lib/cms/sectionRegistry";

const EXPECTED_TYPES = [
  "HERO",
  "BRAND_DIVISIONS",
  "ABOUT_US",
  "SHIPYARD_REFIT",
  "CHAIRMAN",
  "JOURNAL_HIGHLIGHTS",
  "TESTIMONIALS",
  "CTA_VIDEO",
];

describe("section registry completeness", () => {
  it("registers all existing SectionType values exactly once", () => {
    expect(REGISTERED_SECTION_TYPES).toEqual(EXPECTED_TYPES);
    expect(Object.keys(SECTION_REGISTRY).sort()).toEqual(
      Object.keys(SECTION_SCHEMAS).sort()
    );
  });

  it("defines all required registry fields", () => {
    for (const type of EXPECTED_TYPES) {
      const entry = getSectionRegistryEntry(type);
      expect(entry).not.toBeNull();
      expect(entry.type).toBe(type);
      expect(entry.label).toBeTruthy();
      expect(entry.defaultData).not.toBeUndefined();
      expect(entry.schema).toBe(SECTION_SCHEMAS[type]);
      expect(entry.publicComponent).toBeTruthy();
      expect(entry.adminEditor).toBe("SectionFieldsForm");
      expect(entry.previewComponent).toBeTruthy();
      expect(entry.compatibility).toMatchObject({
        homepage: expect.any(Boolean),
        standard: expect.any(Boolean),
        landing: expect.any(Boolean),
      });
    }
  });

  it("provides Zod-valid default data for every registered type", () => {
    for (const type of EXPECTED_TYPES) {
      const result = validateRegisteredSectionData(
        type,
        SECTION_REGISTRY[type].defaultData
      );
      expect(result.success, `${type}: ${JSON.stringify(result.error?.flatten?.())}`).toBe(true);
    }
  });
});

describe("section template compatibility", () => {
  it("allows every existing section on the homepage", () => {
    expect(getCompatibleSectionTypes("HOME", true)).toEqual(EXPECTED_TYPES);
  });

  it("allows HERO only on homepage or landing pages", () => {
    expect(isSectionCompatibleWithTemplate("HERO", "HOME", true)).toBe(true);
    expect(isSectionCompatibleWithTemplate("HERO", "LANDING", false)).toBe(true);
    expect(isSectionCompatibleWithTemplate("HERO", "STANDARD", false)).toBe(false);
  });

  it("returns compatible types for standard and landing templates", () => {
    const standardTypes = getCompatibleSectionTypes("STANDARD", false);
    const landingTypes = getCompatibleSectionTypes("LANDING", false);

    expect(standardTypes).not.toContain("HERO");
    expect(landingTypes).toContain("HERO");
    expect(landingTypes).toEqual(EXPECTED_TYPES);
  });

  it("rejects unknown section types", () => {
    expect(getSectionRegistryEntry("UNKNOWN")).toBeNull();
    expect(isSectionCompatibleWithTemplate("UNKNOWN", "STANDARD", false)).toBe(false);
    expect(validateRegisteredSectionData("UNKNOWN", {}).success).toBe(false);
  });
});
