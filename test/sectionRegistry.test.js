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
  "ABOUT_EDITORIAL",
  "BRAND_DIVISIONS",
  "ABOUT_US",
  "SHIPYARD_REFIT",
  "CHAIRMAN",
  "JOURNAL_HIGHLIGHTS",
  "TESTIMONIALS",
  "CTA_VIDEO",
];
const HOMEPAGE_TYPES = EXPECTED_TYPES.filter(
  (type) => type !== "ABOUT_EDITORIAL"
);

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

  it("validates source-backed About editorial content and rejects unknown layouts", () => {
    const valid = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "HERO",
      title: "A heritage carried forward",
      body: "Traditional craftsmanship meets modern design.",
      sourceUrl: "https://alshaalimarine.com/about/",
      imageUrl:
        "https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_2777.jpeg",
    });
    const timeline = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "TIMELINE",
      title: "Heritage timeline",
      items: [{ year: "1965", label: "Al Shaali Marine established" }],
    });
    const credentials = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "CREDENTIALS",
      title: "Recognition",
      cta: { label: "Explore yacht collections", href: "/yachts" },
      secondaryCta: { label: "Contact", href: "/contact" },
    });
    const founder = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "FOUNDER",
      title: "From Arabian craft to modern yachts",
      founderName: "Abdullah Al Shaali",
      founderRole: "Founder & Chairman",
      pullQuoteLabel: "Company foundation",
      pullQuote: "Arabian boatbuilding heritage remains its foundation.",
    });
    const intro = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "INTRO",
      title: "An Emirati shipyard with roots in Ajman",
      items: [
        { label: "1965", description: "ESTABLISHED" },
        { label: "Ajman, UAE", description: "HOME OF AL SHAALI MARINE" },
      ],
    });
    const shipyard = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "SHIPYARD",
      title: "Inside the Al Shaali shipyard",
      items: [{ label: "Design & performance", description: "Editorial copy." }],
      imageUrl: "https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_1630-scaled.jpg",
    });
    const contact = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "CONTACT",
      title: "A yacht begins with a conversation.",
      cta: { label: "Contact our team", href: "/contact" },
    });
    const map = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "MAP",
      title: "A home in Ajman",
      mapOriginLabel: "Ajman, United Arab Emirates",
      mapEmbedUrl:
        "https://www.google.com/maps?q=Al+Shaali+Marine%2C+Ajman%2C+United+Arab+Emirates&output=embed",
    });
    const invalidMap = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "MAP",
      title: "External map",
      mapEmbedUrl: "https://example.com/maps?q=Ajman&output=embed",
    });
    const network = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "REGIONS",
      title: "International reach",
      mapOriginLabel: "Ajman, UAE",
      items: [{ label: "45+ years of heritage" }],
    });
    const invalid = validateRegisteredSectionData("ABOUT_EDITORIAL", {
      layout: "UNKNOWN_LAYOUT",
      title: "Content required from client",
    });

    expect(valid.success).toBe(true);
    expect(timeline.success).toBe(true);
    expect(credentials.success).toBe(true);
    expect(founder.success).toBe(true);
    expect(intro.success).toBe(true);
    expect(shipyard.success).toBe(true);
    expect(contact.success).toBe(true);
    expect(map.success).toBe(true);
    expect(invalidMap.success).toBe(false);
    expect(network.success).toBe(true);
    expect(invalid.success).toBe(false);
  });
});

describe("section template compatibility", () => {
  it("keeps the existing homepage sections compatible and excludes About Editorial", () => {
    expect(getCompatibleSectionTypes("HOME", true)).toEqual(HOMEPAGE_TYPES);
    expect(
      isSectionCompatibleWithTemplate("ABOUT_EDITORIAL", "HOME", true)
    ).toBe(false);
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
    expect(standardTypes).toContain("ABOUT_EDITORIAL");
    expect(landingTypes).toContain("HERO");
    expect(landingTypes).toEqual(EXPECTED_TYPES);
  });

  it("rejects unknown section types", () => {
    expect(getSectionRegistryEntry("UNKNOWN")).toBeNull();
    expect(isSectionCompatibleWithTemplate("UNKNOWN", "STANDARD", false)).toBe(false);
    expect(validateRegisteredSectionData("UNKNOWN", {}).success).toBe(false);
  });
});
