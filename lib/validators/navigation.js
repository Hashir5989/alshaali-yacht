import { z } from "zod";

const optionalTrimmed = (maxLen) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .optional()
    .nullable()
    .transform((v) => (v === undefined ? undefined : v === "" ? null : v));

const safeHref = z
  .string()
  .trim()
  .max(500)
  .optional()
  .nullable()
  .transform((v) => (v === undefined ? undefined : v === "" ? null : v))
  .refine(
    (val) => {
      if (val === undefined || val === null) return true;
      if (/[\u0000-\u001F\u007F]/.test(val)) return false;
      if (val.startsWith("/")) {
        return !val.startsWith("//") && !val.startsWith("/\\");
      }
      return (
        val.startsWith("#") ||
        val.startsWith("https://") ||
        val.startsWith("http://") ||
        val.startsWith("mailto:") ||
        val.startsWith("tel:")
      );
    },
    "Destination URL must start with /, #, http://, https://, mailto:, or tel:."
  );

export const createNavItemSchema = z
  .object({
    menuId: z.string().trim().min(1, "Menu ID is required."),
    parentId: optionalTrimmed(120),
    pageId: optionalTrimmed(120),
    label: z.string().trim().min(1, "Label is required.").max(120),
    href: safeHref,
    actionType: z.enum(["LINK", "MODAL", "ANCHOR"]).default("LINK"),
    modalTarget: optionalTrimmed(120),
    description: optionalTrimmed(300),
    badge: optionalTrimmed(40),
    iconName: optionalTrimmed(40),
    logoMediaId: optionalTrimmed(120),
    isEnabled: z.boolean().default(true),
    showOnDesktop: z.boolean().default(true),
    showOnMobile: z.boolean().default(true),
    openInNewTab: z.boolean().default(false),
    changeNote: optionalTrimmed(240),
  })
  .superRefine((data, ctx) => {
    if (data.actionType === "LINK" && !data.href && !data.pageId) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["href"],
        message: "A destination URL or linked page is required for LINK items.",
      });
    }
    if (data.actionType === "ANCHOR" && (!data.href || !data.href.includes("#"))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["href"],
        message: "An anchor href (e.g. #about-us or /#fleet) is required for ANCHOR items.",
      });
    }
    if (data.actionType === "MODAL" && !data.modalTarget) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["modalTarget"],
        message: "Modal target label is required for MODAL items.",
      });
    }
  });

export const updateNavItemSchema = z
  .object({
    parentId: optionalTrimmed(120),
    pageId: optionalTrimmed(120),
    label: z.string().trim().min(1, "Label is required.").max(120).optional(),
    href: safeHref,
    actionType: z.enum(["LINK", "MODAL", "ANCHOR"]).optional(),
    modalTarget: optionalTrimmed(120),
    description: optionalTrimmed(300),
    badge: optionalTrimmed(40),
    iconName: optionalTrimmed(40),
    logoMediaId: optionalTrimmed(120),
    isEnabled: z.boolean().optional(),
    showOnDesktop: z.boolean().optional(),
    showOnMobile: z.boolean().optional(),
    openInNewTab: z.boolean().optional(),
    changeNote: optionalTrimmed(240),
  });

export const reorderNavItemsSchema = z.object({
  menuId: z.string().trim().min(1, "Menu ID is required."),
  parentId: z
    .string()
    .trim()
    .optional()
    .nullable()
    .transform((v) => (v === "" ? null : v ?? null)),
  orderedIds: z
    .array(z.string().trim().min(1))
    .min(1, "At least one item ID is required."),
});
