import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createJournalSchema } from "@/lib/validators/journal";
import { createContentRevision } from "@/lib/revisions";
import { revalidateJournalTags } from "@/lib/cms/revalidate";

export async function GET(request) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.JOURNAL_MANAGE
  );
  if (errorResponse) return errorResponse;

  const { searchParams } = new URL(request.url);
  const search = (searchParams.get("search") || "").trim();
  const status = searchParams.get("status") || "ALL";
  const category = (searchParams.get("category") || "").trim();
  const page = Math.max(1, Number(searchParams.get("page") || 1));
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") || 12)));
  const skip = (page - 1) * limit;

  const where = {
    ...(status !== "ALL" && ["DRAFT", "PUBLISHED", "UNPUBLISHED"].includes(status)
      ? { status }
      : {}),
    ...(category ? { category: { equals: category, mode: "insensitive" } } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" } },
            { slug: { contains: search, mode: "insensitive" } },
            { category: { contains: search, mode: "insensitive" } },
            { excerpt: { contains: search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [articles, total, imageAssets] = await Promise.all([
    prisma.journalArticle.findMany({
      where,
      skip,
      take: limit,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      include: {
        featuredImage: { select: { id: true, filename: true, url: true, altText: true } },
        updatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.journalArticle.count({ where }),
    prisma.media.findMany({
      where: { mediaType: "IMAGE" },
      orderBy: { createdAt: "desc" },
      select: { id: true, filename: true, title: true, url: true },
    }),
  ]);

  return NextResponse.json(
    {
      articles,
      imageAssets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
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

  const parsed = createJournalSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const slugExists = await prisma.journalArticle.findUnique({
    where: { slug: d.slug },
    select: { id: true },
  });
  if (slugExists) {
    return NextResponse.json(
      { error: `An article with slug "${d.slug}" already exists.` },
      { status: 409 }
    );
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

  const created = await prisma.$transaction(async (tx) => {
    const article = await tx.journalArticle.create({
      data: {
        title: d.title,
        slug: d.slug,
        category: d.category,
        dateLabel: d.dateLabel,
        readTime: d.readTime,
        excerpt: d.excerpt,
        content: d.content,
        featuredImageId: d.featuredImageId ?? null,
        status: d.status,
        sortOrder: d.sortOrder,
        seoTitle: d.seoTitle ?? null,
        seoDescription: d.seoDescription ?? null,
        seoKeywords: d.seoKeywords ?? null,
        publishedAt: d.status === "PUBLISHED" ? new Date() : null,
        updatedById: user.id,
      },
      include: {
        featuredImage: { select: { id: true, filename: true, url: true, altText: true } },
        updatedBy: { select: { id: true, name: true } },
      },
    });

    await createContentRevision(tx, {
      entityType: "JOURNAL_ARTICLE",
      entityId: article.id,
      journalArticleId: article.id,
      snapshot: article,
      changeNote: d.changeNote || `Created journal article (${article.slug})`,
      createdById: user.id,
    });

    return article;
  });

  if (created.status === "PUBLISHED") {
    revalidateJournalTags([created.slug]);
  }

  return NextResponse.json(
    { article: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
