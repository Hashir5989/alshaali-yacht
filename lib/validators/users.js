import { z } from "zod";

export const passwordPolicySchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .max(128, "Password must be 128 characters or fewer.");

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120),
  email: z.string().trim().toLowerCase().email("Valid email is required.").max(180),
  password: passwordPolicySchema,
  roleName: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]),
  isActive: z.boolean().default(true),
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1, "Name is required.").max(120).optional(),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Valid email is required.")
    .max(180)
    .optional(),
  roleName: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR"]).optional(),
  isActive: z.boolean().optional(),
  newPassword: passwordPolicySchema.optional(),
});
