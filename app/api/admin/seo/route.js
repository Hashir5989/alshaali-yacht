import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.SEO_MANAGE);
  if (errorResponse) return errorResponse;

  const [pages, imageAssets] = await Promise.all([
    prisma.page.findMany({
      orderBy: [{ isHomepage: "desc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        slug: true,
        isHomepage: true,
        status: true,
        seoMetadata: {
          include: {
            ogImageMedia: { select: { id: true, filename: true, url: true, title: true } },
            updatedBy: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.media.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, title: true, url: true },
    }),
  ]);

  return NextResponse.json(
    { pages, imageAssets },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
