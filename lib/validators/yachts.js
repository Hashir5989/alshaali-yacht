import { z } from "zod";

const nullableText = z.string().trim().max(4000).optional().nullable();

export const yachtCategorySchema = z.object({
  name: z.string().trim().min(1).max(160),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  sourceUrl: z.string().trim().url().optional().nullable(),
  description: nullableText,
  featuredImageUrl: nullableText,
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).default("DRAFT"),
  sortOrder: z.number().int().min(0).optional(),
});

export const yachtSchema = z.object({
  name: z.string().trim().min(1).max(180),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/).max(120),
  sourceUrl: z.string().trim().url().optional().nullable(),
  categoryId: z.string().trim().optional().nullable(),
  shortDescription: nullableText,
  description: nullableText,
  featuredImageUrl: nullableText,
  gallery: z.array(z.object({
    url: z.string().trim().min(1),
    title: z.string().trim().optional().nullable(),
    alt: z.string().trim().optional().nullable(),
  })).optional().nullable(),
  specifications: z.array(z.object({
    label: z.string().trim().min(1).max(160),
    value: z.string().trim().max(400),
  })).optional().nullable(),
  brochureUrl: z.string().trim().optional().nullable(),
  lengthMeters: z.number().positive().optional().nullable(),
  lengthFeet: z.number().positive().optional().nullable(),
  beam: nullableText,
  draft: nullableText,
  fuelCapacity: nullableText,
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).default("DRAFT"),
  sortOrder: z.number().int().min(0).optional(),
});

export const enquiryUpdateSchema = z.object({
  status: z.enum(["NEW", "READ", "IN_PROGRESS", "RESPONDED", "CLOSED"]),
  internalNotes: z.string().trim().max(5000).optional().nullable(),
});
