import { z } from "zod";

const optionalNullableStr = (max) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .nullable()
    .transform((v) => (v === undefined ? undefined : v === "" ? null : v));

export const journalSlugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Slug is required.")
  .max(160, "Slug must be 160 characters or fewer.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and hyphens."
  );

export const createJournalSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(220),
  slug: journalSlugSchema,
  category: z.string().trim().min(1, "Category is required.").max(80),
  dateLabel: z.string().trim().min(1, "Display date is required.").max(80),
  readTime: z.string().trim().min(1, "Read time is required.").max(60),
  excerpt: z.string().trim().min(1, "Excerpt is required.").max(600),
  content: z.string().trim().min(1, "Article content is required.").max(20000),
  featuredImageId: optionalNullableStr(120),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).default("DRAFT"),
  sortOrder: z.coerce.number().int().min(0).max(9999).default(0),
  seoTitle: optionalNullableStr(160),
  seoDescription: optionalNullableStr(360),
  seoKeywords: optionalNullableStr(500),
  changeNote: optionalNullableStr(240),
});

export const updateJournalSchema = z.object({
  title: z.string().trim().min(1, "Title is required.").max(220).optional(),
  slug: journalSlugSchema.optional(),
  category: z.string().trim().min(1, "Category is required.").max(80).optional(),
  dateLabel: z.string().trim().min(1, "Display date is required.").max(80).optional(),
  readTime: z.string().trim().min(1, "Read time is required.").max(60).optional(),
  excerpt: z.string().trim().min(1, "Excerpt is required.").max(600).optional(),
  content: z.string().trim().min(1, "Article content is required.").max(20000).optional(),
  featuredImageId: optionalNullableStr(120),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  seoTitle: optionalNullableStr(160),
  seoDescription: optionalNullableStr(360),
  seoKeywords: optionalNullableStr(500),
  changeNote: optionalNullableStr(240),
});
