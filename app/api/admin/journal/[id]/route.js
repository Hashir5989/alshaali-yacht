import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { updateJournalSchema } from "@/lib/validators/journal";
import { createContentRevision } from "@/lib/revisions";
import { revalidateJournalTags } from "@/lib/cms/revalidate";

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.JOURNAL_MANAGE
  );
  if (errorResponse) return errorResponse;

  const article = await prisma.journalArticle.findUnique({
    where: { id: params.id },
    include: {
      featuredImage: { select: { id: true, filename: true, url: true, altText: true } },
      updatedBy: { select: { id: true, name: true } },
      revisions: {
        take: 20,
        orderBy: { createdAt: "desc" },
        include: { createdBy: { select: { id: true, name: true } } },
      },
    },
  });

  if (!article) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  return NextResponse.json(
    { article },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.JOURNAL_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateJournalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.journalArticle.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  const d = parsed.data;
  if (d.slug && d.slug !== existing.slug) {
    const conflict = await prisma.journalArticle.findUnique({
      where: { slug: d.slug },
      select: { id: true },
    });
    if (conflict) {
      return NextResponse.json(
        { error: `An article with slug "${d.slug}" already exists.` },
        { status: 409 }
      );
    }
  }

  if (d.featuredImageId) {
    const img = await prisma.media.findUnique({
      where: { id: d.featuredImageId },
      select: { id: true, mediaType: true },
    });
    if (!img || img.mediaType !== "IMAGE") {
      return NextResponse.json(
        { error: "Featured image must reference an existing IMAGE media asset." },
        { status: 400 }
      );
    }
  }

  const nextStatus = d.status ?? existing.status;
  const nextPublishedAt =
    nextStatus === "PUBLISHED" && existing.status !== "PUBLISHED"
      ? new Date()
      : existing.publishedAt;

  const updated = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "JOURNAL_ARTICLE",
      entityId: existing.id,
      journalArticleId: existing.id,
      snapshot: existing,
      changeNote: d.changeNote || `Pre-edit article snapshot (${existing.slug})`,
      createdById: user.id,
    });

    return tx.journalArticle.update({
      where: { id: existing.id },
      data: {
        title: d.title ?? existing.title,
        slug: d.slug ?? existing.slug,
        category: d.category ?? existing.category,
        dateLabel: d.dateLabel ?? existing.dateLabel,
        readTime: d.readTime ?? existing.readTime,
        excerpt: d.excerpt ?? existing.excerpt,
        content: d.content ?? existing.content,
        featuredImageId:
          d.featuredImageId !== undefined
            ? d.featuredImageId
            : existing.featuredImageId,
        status: nextStatus,
        sortOrder: d.sortOrder ?? existing.sortOrder,
        seoTitle: d.seoTitle !== undefined ? d.seoTitle : existing.seoTitle,
        seoDescription:
          d.seoDescription !== undefined
            ? d.seoDescription
            : existing.seoDescription,
        seoKeywords:
          d.seoKeywords !== undefined ? d.seoKeywords : existing.seoKeywords,
        publishedAt: nextPublishedAt,
        updatedById: user.id,
      },
      include: {
        featuredImage: { select: { id: true, filename: true, url: true, altText: true } },
        updatedBy: { select: { id: true, name: true } },
      },
    });
  });

  if (existing.status === "PUBLISHED" || updated.status === "PUBLISHED") {
    revalidateJournalTags([existing.slug, updated.slug]);
  }

  return NextResponse.json(
    { article: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.JOURNAL_MANAGE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.journalArticle.findUnique({
    where: { id: params.id },
  });
  if (!existing) {
    return NextResponse.json({ error: "Article not found." }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "JOURNAL_ARTICLE",
      entityId: existing.id,
      journalArticleId: null,
      snapshot: existing,
      changeNote: `Deleted journal article (${existing.slug})`,
      createdById: user.id,
    });

    await tx.journalArticle.delete({ where: { id: existing.id } });
  });

  if (existing.status === "PUBLISHED") {
    revalidateJournalTags([existing.slug]);
  }

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
