import { z } from "zod";

const RESERVED_SLUGS = new Set([
  "admin",
  "api",
  "_next",
  "assets",
  "media",
  "uploads",
  "careers",
  "contact",
  "disclaimer",
  "impressum",
  "new-build",
  "news",
  "privacy",
  "projects",
  "refit",
  "yachts",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

export const pageSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required.")
  .max(120, "Slug must be 120 characters or fewer.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and hyphens."
  )
  .refine((slug) => !RESERVED_SLUGS.has(slug), "This slug is reserved.");

export const createPageSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160),
  slug: pageSlugSchema.refine(
    (slug) => slug !== "home",
    "The 'home' slug is reserved for the homepage."
  ),
  template: z.enum(["STANDARD", "LANDING"]).default("STANDARD"),
  changeNote: z.string().trim().max(240).optional(),
});

export const updatePageSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(160).optional(),
  slug: pageSlugSchema.optional(),
  template: z.enum(["HOME", "STANDARD", "LANDING"]).optional(),
  changeNote: z.string().trim().max(240).optional(),
});

export const reorderSectionsSchema = z.object({
  orderedIds: z
    .array(z.string().trim().min(1))
    .min(1, "At least one section ID is required."),
});

export const updateSectionDraftSchema = z.object({
  isEnabled: z.boolean().optional(),
  draftData: z.record(z.string(), z.unknown()).optional(),
  changeNote: z.string().trim().max(240).optional(),
});
