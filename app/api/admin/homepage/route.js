import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const homepage = await prisma.page.findFirst({
    where: { isHomepage: true },
    include: {
      sections: {
        orderBy: { sortOrder: "asc" },
        include: {
          updatedBy: {
            select: { id: true, name: true, email: true },
          },
        },
      },
      seoMetadata: true,
    },
  });

  if (!homepage) {
    return NextResponse.json(
      { error: "Homepage record not found in database." },
      { status: 404 }
    );
  }

  const mediaAssets = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      filename: true,
      mediaType: true,
      url: true,
      altText: true,
      title: true,
    },
  });

  return NextResponse.json(
    { homepage, mediaAssets },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
