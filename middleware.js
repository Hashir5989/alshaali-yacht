import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";
import { resolvePermanentRedirect } from "@/lib/cms/redirects";

export async function middleware(request) {
  const { pathname, search } = request.nextUrl;

  const redirectDest = resolvePermanentRedirect(pathname);
  if (redirectDest && redirectDest !== pathname) {
    const destUrl = new URL(`${redirectDest}${search || ""}`, request.url);
    return NextResponse.redirect(destUrl, { status: 301 });
  }

  if (pathname === "/admin/login" || pathname.startsWith("/api/auth/")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  const session = await verifySessionToken(token);

  if (!session) {
    if (pathname.startsWith("/api/admin/")) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401, headers: { "Cache-Control": "no-store" } }
      );
    }

    const loginUrl = new URL("/admin/login", request.url);
    if (pathname !== "/admin") {
      loginUrl.searchParams.set("next", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/admin/:path*",
    "/api/admin/:path*",
    "/career",
    "/career/",
    "/blog",
    "/blog/",
    "/news-and-articles",
    "/news-and-articles/",
    "/yacht/asmaraty-130",
    "/yacht/asmaraty-130/",
    "/yacht/asmaraty-100",
    "/yacht/asmaraty-100/",
    "/yacht/asmaraty-77",
    "/yacht/asmaraty-77/",
    "/yacht/as-40-w",
    "/yacht/as-40-w/",
    "/yacht/as-47-pessenger",
    "/yacht/as-47-pessenger/",
    "/yacht/glory-series-40-luxury-yacht-in-uae",
    "/yacht/glory-series-40-luxury-yacht-in-uae/",
  ],
};
