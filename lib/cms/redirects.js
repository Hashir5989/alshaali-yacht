/**
 * Verified 301 permanent redirects for migrated legacy URLs.
 * Keys are normalized without trailing slashes; both `/path` and `/path/` match.
 */
export const PERMANENT_301_REDIRECTS = {
  "/career": "/careers",
  "/blog": "/news",
  "/news-and-articles": "/news",
  "/yacht/asmaraty-130": "/yachts/as-130",
  "/yacht/asmaraty-100": "/yachts/as-100",
  "/yacht/asmaraty-77": "/yachts/asmaraty-77",
  "/yacht/as-40-w": "/yachts/as-40-w",
  "/yacht/as-47-pessenger": "/yachts/as-47-pessenger",
  "/yacht/glory-series-40-luxury-yacht-in-uae": "/yachts/glory-series-40",
};

export function resolvePermanentRedirect(pathname) {
  if (!pathname || pathname === "/") return null;
  const normalized = pathname.endsWith("/") ? pathname.slice(0, -1) : pathname;
  return PERMANENT_301_REDIRECTS[normalized] || null;
}
