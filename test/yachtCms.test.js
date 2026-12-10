import { describe, expect, it } from "vitest";
import {
  yachtCategorySchema,
  yachtSchema,
  enquiryUpdateSchema,
} from "@/lib/validators/yachts";

describe("yacht CMS validation", () => {
  it("accepts a source-backed yacht with an empty optional description", () => {
    const result = yachtSchema.safeParse({
      name: "ASMARATY G 77 Luxury Yacht",
      slug: "asmaraty-77",
      sourceUrl: "https://alshaalimarine.com/yacht/asmaraty-77/",
      shortDescription: null,
      description: null,
      status: "PUBLISHED",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid yacht slugs and unsupported status", () => {
    expect(yachtSchema.safeParse({
      name: "Test",
      slug: "Invalid Slug",
      status: "PUBLISHED",
    }).success).toBe(false);
    expect(yachtSchema.safeParse({
      name: "Test",
      slug: "test",
      status: "ARCHIVED",
    }).success).toBe(false);
  });

  it("validates yacht categories", () => {
    expect(yachtCategorySchema.safeParse({
      name: "As Series",
      slug: "as-series",
      sourceUrl: "https://alshaalimarine.com/yacht-categories/as-series/",
      status: "PUBLISHED",
    }).success).toBe(true);
  });

  it("validates enquiry status and internal notes", () => {
    expect(enquiryUpdateSchema.safeParse({
      status: "IN_PROGRESS",
      internalNotes: "Content required from client.",
    }).success).toBe(true);
    expect(enquiryUpdateSchema.safeParse({
      status: "INVALID",
      internalNotes: "",
    }).success).toBe(false);
  });
});
