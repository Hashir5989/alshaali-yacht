import { z } from "zod";

const nonEmpty = (label, max = 300) =>
  z.string().trim().min(1, `${label} is required.`).max(max);

const mediaPath = (label) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .refine(
      (val) =>
        val.startsWith("/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      `${label} must be a valid relative path or URL.`
    );

export const footerSettingSchema = z.object({
  newsletter: z.object({
    tagline: nonEmpty("Newsletter tagline", 160),
    title: nonEmpty("Newsletter title", 200),
    description: nonEmpty("Newsletter description", 500),
    placeholder: nonEmpty("Newsletter placeholder", 120),
    buttonLabel: nonEmpty("Newsletter button label", 60),
    successMessage: nonEmpty("Newsletter success message", 240),
    privacyNote: nonEmpty("Newsletter privacy note", 200),
  }),
  brand: z.object({
    logoUrl: mediaPath("Footer logo URL"),
    logoAlt: nonEmpty("Footer logo alt text", 120),
    description: nonEmpty("Footer brand description", 600),
    establishedText: nonEmpty("Established text", 120),
  }),
  columns: z.object({
    navigationTitle: nonEmpty("Navigation column title", 80),
    brandsTitle: nonEmpty("Brands column title", 80),
    contactTitle: nonEmpty("Contact column title", 80),
  }),
  contact: z.object({
    email: z.string().trim().email("Contact email must be a valid email address."),
    phone: nonEmpty("Contact phone", 40),
  }),
  bottomBar: z.object({
    copyright: nonEmpty("Copyright text", 200),
    locations: nonEmpty("Locations text", 160),
    environmentalNote: nonEmpty("Environmental statement", 800),
  }),
});

export const headerSettingSchema = z.object({
  lightLogoUrl: mediaPath("Header light logo URL"),
  darkLogoUrl: mediaPath("Header dark logo URL"),
  logoAlt: nonEmpty("Header logo alt text", 120),
  brandsDropdownTitle: nonEmpty("Brands dropdown title", 120),
  brandsFooterCtaLabel: nonEmpty("Brands footer CTA label", 120),
  moreDropdownTitle: nonEmpty("More dropdown title", 120),
  soundAmbience: z.object({
    onLabel: nonEmpty("Sound ON label", 60),
    offLabel: nonEmpty("Sound OFF label", 60),
    muteTitle: nonEmpty("Sound mute tooltip", 120),
    enableTitle: nonEmpty("Sound enable tooltip", 120),
  }),
});

export const SETTING_SCHEMAS = {
  footer: footerSettingSchema,
  header: headerSettingSchema,
};

export function validateSettingValue(key, value) {
  const schema = SETTING_SCHEMAS[key];
  if (!schema) {
    return {
      success: false,
      error: new Error(`Unsupported website setting key: ${key}`),
    };
  }
  return schema.safeParse(value);
}
