import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";

export async function GET(request) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.PAGES_READ);
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const entityType = searchParams.get("entityType") || undefined;
  const entityId = searchParams.get("entityId") || undefined;
  const pageId = searchParams.get("pageId") || undefined;
  const pageSectionId = searchParams.get("pageSectionId") || undefined;
  const pageNum = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 20)));
  const skip = (pageNum - 1) * limit;

  const where = {
    ...(entityType ? { entityType } : {}),
    ...(entityId ? { entityId } : {}),
    ...(pageId ? { pageId } : {}),
    ...(pageSectionId ? { pageSectionId } : {}),
  };

  const [revisions, total] = await Promise.all([
    prisma.contentRevision.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: {
        createdBy: { select: { id: true, name: true, email: true } },
        page: { select: { id: true, title: true, slug: true } },
        pageSection: { select: { id: true, sectionKey: true, sectionType: true } },
      },
    }),
    prisma.contentRevision.count({ where }),
  ]);

  return NextResponse.json(
    {
      revisions,
      pagination: {
        page: pageNum,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
