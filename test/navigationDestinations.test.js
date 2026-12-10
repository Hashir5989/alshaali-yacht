import { describe, expect, it } from "vitest";
import { sanitizePublicNavigation } from "@/lib/cms/navigation";
import { resolvePublicNavigationItem } from "@/lib/cms/navigationDestinations";

describe("public navigation destinations", () => {
  it.each([
    ["header-about", "/about"],
    ["header-career", "/careers"],
    ["header-brands-asmaraty", "/asmaraty"],
    ["header-brands-glory", "/glory"],
    ["header-brands-warrior", "/yacht-categories/worrior-series"],
    ["header-more-news", "/news"],
    ["header-more-contact", "/contact"],
    ["footer-brands-chairman", "/#chairman-vision"],
    ["footer-brands-testimonials", "/#testimonials"],
    ["footer-contact-impressum", "/impressum"],
    ["footer-contact-privacy", "/privacy"],
  ])("turns %s into a direct link", (seedKey, href) => {
    expect(
      resolvePublicNavigationItem({
        seedKey,
        actionType: "MODAL",
        modalTarget: "placeholder",
      })
    ).toMatchObject({
      actionType: "LINK",
      href,
      modalTarget: null,
    });
  });

  it("leaves non-modal and unrecognized CMS items unchanged", () => {
    const link = { seedKey: "header-home", actionType: "LINK", href: "/" };
    const customModal = { seedKey: "custom-item", actionType: "MODAL" };

    expect(resolvePublicNavigationItem(link)).toBe(link);
    expect(resolvePublicNavigationItem(customModal)).toBe(customModal);
  });

  it("publishes mapped CMS entries as links", () => {
    const navigation = sanitizePublicNavigation(
      {
        HEADER: [
          {
            id: "about-id",
            seedKey: "header-about",
            label: "About Us",
            actionType: "MODAL",
            modalTarget: "About Us",
            isEnabled: true,
          },
        ],
      },
      []
    );

    expect(navigation.HEADER[0]).toMatchObject({
      label: "About Us",
      actionType: "LINK",
      href: "/about",
      modalTarget: null,
    });
  });
});
