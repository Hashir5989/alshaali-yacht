import { z } from "zod";

export const mediaMetadataSchema = z.object({
  title: z
    .string()
    .trim()
    .max(180, "Title must be 180 characters or fewer.")
    .optional()
    .nullable(),
  altText: z
    .string()
    .trim()
    .max(255, "Alt text must be 255 characters or fewer.")
    .optional()
    .nullable(),
});

export const mediaQuerySchema = z.object({
  search: z.string().trim().max(120).optional().default(""),
  mediaType: z.enum(["ALL", "IMAGE", "VIDEO"]).optional().default("ALL"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(60).optional().default(18),
});
