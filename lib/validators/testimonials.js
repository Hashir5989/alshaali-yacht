import { z } from "zod";

const optionalNote = z
  .string()
  .trim()
  .max(240)
  .optional()
  .nullable()
  .transform((v) => (v === undefined ? undefined : v === "" ? null : v));

export const ALLOWED_TESTIMONIAL_ICONS = ["Anchor", "Compass", "Award", "ShieldCheck"];

export const createTestimonialSchema = z.object({
  clientType: z.string().trim().min(1, "Client type is required.").max(140),
  vessel: z.string().trim().min(1, "Vessel is required.").max(140),
  location: z.string().trim().min(1, "Location is required.").max(140),
  rating: z.coerce.number().int().min(1).max(5).default(5),
  iconName: z.enum(["Anchor", "Compass", "Award", "ShieldCheck"]).default("Anchor"),
  message: z.string().trim().min(1, "Testimonial message is required.").max(2000),
  highlight: z.string().trim().min(1, "Highlight is required.").max(180),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).default("DRAFT"),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  changeNote: optionalNote,
});

export const updateTestimonialSchema = z.object({
  clientType: z.string().trim().min(1).max(140).optional(),
  vessel: z.string().trim().min(1).max(140).optional(),
  location: z.string().trim().min(1).max(140).optional(),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  iconName: z.enum(["Anchor", "Compass", "Award", "ShieldCheck"]).optional(),
  message: z.string().trim().min(1).max(2000).optional(),
  highlight: z.string().trim().min(1).max(180).optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "UNPUBLISHED"]).optional(),
  sortOrder: z.coerce.number().int().min(0).max(9999).optional(),
  changeNote: optionalNote,
});

export const reorderTestimonialsSchema = z.object({
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});
