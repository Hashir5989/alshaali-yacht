import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { seoMetadataSchema } from "@/lib/validators/seo";
import { createContentRevision } from "@/lib/revisions";
import { revalidateHomepageTags, revalidateCmsPageTag } from "@/lib/cms/revalidate";

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.SEO_MANAGE);
  if (errorResponse) return errorResponse;

  const page = await prisma.page.findUnique({
    where: { id: params.pageId },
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
  });

  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  return NextResponse.json(
    { page },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PUT(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SEO_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const page = await prisma.page.findUnique({
    where: { id: params.pageId },
    include: { seoMetadata: true },
  });
  if (!page) {
    return NextResponse.json({ error: "Page not found." }, { status: 404 });
  }

  const existing = page.seoMetadata;

  // Preserve existing SEO values unless explicitly provided in payload
  const mergedInput = {
    metaTitle:
      body.metaTitle !== undefined ? body.metaTitle : existing?.metaTitle || "",
    metaDescription:
      body.metaDescription !== undefined
        ? body.metaDescription
        : existing?.metaDescription || "",
    metaKeywords:
      body.metaKeywords !== undefined
        ? body.metaKeywords
        : existing?.metaKeywords ?? null,
    canonicalUrl:
      body.canonicalUrl !== undefined
        ? body.canonicalUrl
        : existing?.canonicalUrl ?? null,
    ogTitle:
      body.ogTitle !== undefined ? body.ogTitle : existing?.ogTitle ?? null,
    ogDescription:
      body.ogDescription !== undefined
        ? body.ogDescription
        : existing?.ogDescription ?? null,
    ogImageMediaId:
      body.ogImageMediaId !== undefined
        ? body.ogImageMediaId
        : existing?.ogImageMediaId ?? null,
    robotsIndex:
      body.robotsIndex !== undefined
        ? body.robotsIndex
        : existing?.robotsIndex ?? true,
    robotsFollow:
      body.robotsFollow !== undefined
        ? body.robotsFollow
        : existing?.robotsFollow ?? true,
    includeInSitemap:
      body.includeInSitemap !== undefined
        ? body.includeInSitemap
        : existing?.includeInSitemap ?? true,
    changeNote: body.changeNote ?? null,
  };

  const parsed = seoMetadataSchema.safeParse(mergedInput);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "SEO validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  if (parsed.data.ogImageMediaId) {
    const img = await prisma.media.findUnique({
      where: { id: parsed.data.ogImageMediaId },
      select: { id: true, mediaType: true },
    });
    if (!img || img.mediaType !== "IMAGE") {
      return NextResponse.json(
        { error: "Open Graph image must reference an existing IMAGE media asset." },
        { status: 400 }
      );
    }
  }

  const saved = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "PAGE",
      entityId: page.id,
      pageId: page.id,
      snapshot: {
        title: page.title,
        slug: page.slug,
        template: page.template,
        status: page.status,
        seoMetadata: existing,
      },
      changeNote:
        parsed.data.changeNote || `Pre-edit SEO snapshot (${page.slug})`,
      createdById: user.id,
    });

    return tx.seoMetadata.upsert({
      where: { pageId: page.id },
      update: {
        metaTitle: parsed.data.metaTitle,
        metaDescription: parsed.data.metaDescription,
        metaKeywords: parsed.data.metaKeywords,
        canonicalUrl: parsed.data.canonicalUrl,
        ogTitle: parsed.data.ogTitle,
        ogDescription: parsed.data.ogDescription,
        ogImageMediaId: parsed.data.ogImageMediaId,
        robotsIndex: parsed.data.robotsIndex ?? true,
        robotsFollow: parsed.data.robotsFollow ?? true,
        includeInSitemap: parsed.data.includeInSitemap ?? true,
        updatedById: user.id,
      },
      create: {
        pageId: page.id,
        metaTitle: parsed.data.metaTitle,
        metaDescription: parsed.data.metaDescription,
        metaKeywords: parsed.data.metaKeywords,
        canonicalUrl: parsed.data.canonicalUrl,
        ogTitle: parsed.data.ogTitle,
        ogDescription: parsed.data.ogDescription,
        ogImageMediaId: parsed.data.ogImageMediaId,
        robotsIndex: parsed.data.robotsIndex ?? true,
        robotsFollow: parsed.data.robotsFollow ?? true,
        includeInSitemap: parsed.data.includeInSitemap ?? true,
        updatedById: user.id,
      },
      include: {
        ogImageMedia: { select: { id: true, filename: true, url: true, title: true } },
        updatedBy: { select: { id: true, name: true } },
      },
    });
  });

  if (page.status === "PUBLISHED") {
    if (page.isHomepage) {
      revalidateHomepageTags(["homepage-seo"]);
    } else {
      revalidateCmsPageTag(page.slug);
    }
  }

  return NextResponse.json(
    { seoMetadata: saved },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
