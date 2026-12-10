const PUBLIC_PAGE_DESTINATIONS = {
  "header-about": "/about",
  "header-shipyard": "/new-build",
  "header-career": "/careers",
  "header-brands-asmaraty": "/asmaraty",
  "header-brands-glory": "/glory",
  "header-brands-warrior": "/yacht-categories/worrior-series",
  "header-more-news": "/news",
  "header-more-events": "/news",
  "header-more-contact": "/contact",
  "footer-nav-about": "/about",
  "footer-nav-shipyard": "/new-build",
  "footer-nav-career": "/careers",
  "footer-nav-news": "/news",
  "footer-brands-asmaraty": "/asmaraty",
  "footer-brands-glory": "/glory",
  "footer-brands-warrior": "/yacht-categories/worrior-series",
  "footer-brands-chairman": "/#chairman-vision",
  "footer-brands-testimonials": "/#testimonials",
  "footer-contact-write": "/contact",
  "footer-contact-impressum": "/impressum",
  "footer-contact-privacy": "/privacy",
};

export function resolvePublicNavigationItem(item) {
  if (!item || item.actionType !== "MODAL") return item;

  const href = PUBLIC_PAGE_DESTINATIONS[item.seedKey];
  if (!href) return item;

  return {
    ...item,
    actionType: "LINK",
    href,
    modalTarget: null,
  };
}
