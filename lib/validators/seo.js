import { z } from "zod";

const optionalNullableStr = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null));

export const seoMetadataSchema = z.object({
  metaTitle: z
    .string()
    .trim()
    .min(1, "Meta title is required.")
    .max(160, "Meta title must be 160 characters or fewer."),
  metaDescription: z
    .string()
    .trim()
    .min(1, "Meta description is required.")
    .max(360, "Meta description must be 360 characters or fewer."),
  metaKeywords: optionalNullableStr(500),
  canonicalUrl: z
    .string()
    .trim()
    .max(500)
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null))
    .refine(
      (val) =>
        val === null ||
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "Canonical URL must start with /, http://, or https://."
    ),
  ogTitle: optionalNullableStr(160),
  ogDescription: optionalNullableStr(360),
  ogImageMediaId: optionalNullableStr(120),
  robotsIndex: z.boolean().optional(),
  robotsFollow: z.boolean().optional(),
  includeInSitemap: z.boolean().optional(),
  changeNote: optionalNullableStr(240),
});
