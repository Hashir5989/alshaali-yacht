import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";

export async function GET() {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.DASHBOARD_VIEW
  );
  if (errorResponse) return errorResponse;

  const [
    totalPages,
    publishedPages,
    draftPages,
    totalSections,
    publishedSections,
    enabledSections,
    mediaCount,
    journalCount,
    publishedJournalCount,
    testimonialCount,
    publishedTestimonialCount,
    userCount,
    revisionCount,
    recentRevisions,
  ] = await Promise.all([
    prisma.page.count(),
    prisma.page.count({ where: { status: "PUBLISHED" } }),
    prisma.page.count({ where: { status: { not: "PUBLISHED" } } }),
    prisma.pageSection.count(),
    prisma.pageSection.count({ where: { status: "PUBLISHED" } }),
    prisma.pageSection.count({ where: { isEnabled: true } }),
    prisma.media.count(),
    prisma.journalArticle.count(),
    prisma.journalArticle.count({ where: { status: "PUBLISHED" } }),
    prisma.testimonial.count(),
    prisma.testimonial.count({ where: { status: "PUBLISHED" } }),
    prisma.user.count(),
    prisma.contentRevision.count(),
    prisma.contentRevision.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        entityType: true,
        entityId: true,
        version: true,
        changeNote: true,
        createdAt: true,
        createdBy: {
          select: { id: true, name: true, email: true },
        },
        page: {
          select: { id: true, title: true, slug: true },
        },
        pageSection: {
          select: { id: true, sectionKey: true, sectionType: true },
        },
      },
    }),
  ]);

  return NextResponse.json(
    {
      user,
      stats: {
        totalPages,
        publishedPages,
        draftPages,
        totalSections,
        publishedSections,
        enabledSections,
        mediaCount,
        journalCount,
        publishedJournalCount,
        testimonialCount,
        publishedTestimonialCount,
        userCount,
        revisionCount,
      },
      recentRevisions,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
