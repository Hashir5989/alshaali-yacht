import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { getNavigationPublishStatus } from "@/lib/cms/navigation";

export async function GET() {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.NAVIGATION_MANAGE
  );
  if (errorResponse) return errorResponse;

  const [menus, pages, logos, revisions, publishStatus] = await Promise.all([
    prisma.navigationMenu.findMany({
      orderBy: { location: "asc" },
      include: {
        items: {
          orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
          include: {
            page: { select: { id: true, title: true, slug: true, status: true } },
            logoMedia: { select: { id: true, filename: true, url: true, altText: true } },
          },
        },
      },
    }),
    prisma.page.findMany({
      orderBy: [{ isHomepage: "desc" }, { title: "asc" }],
      select: { id: true, title: true, slug: true, isHomepage: true, status: true },
    }),
    prisma.media.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, title: true, url: true },
    }),
    prisma.contentRevision.findMany({
      where: { entityType: { in: ["NAVIGATION_ITEM", "NAVIGATION_MENU"] } },
      take: 25,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
      },
    }),
    getNavigationPublishStatus(prisma),
  ]);

  return NextResponse.json(
    { menus, pages, logos, revisions, publishStatus },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
