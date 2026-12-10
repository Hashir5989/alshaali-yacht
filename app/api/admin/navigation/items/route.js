import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createNavItemSchema } from "@/lib/validators/navigation";
import { createContentRevision } from "@/lib/revisions";
import {
  ensureNavigationPublishBaseline,
  syncNavigationDraftSnapshot,
} from "@/lib/cms/navigation";

export async function POST(request) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.NAVIGATION_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = createNavItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;

  const menu = await prisma.navigationMenu.findUnique({
    where: { id: data.menuId },
  });
  if (!menu) {
    return NextResponse.json({ error: "Navigation menu not found." }, { status: 404 });
  }

  if (data.parentId) {
    const parent = await prisma.navigationItem.findUnique({
      where: { id: data.parentId },
      select: { id: true, menuId: true, parentId: true },
    });
    if (!parent || parent.menuId !== menu.id) {
      return NextResponse.json(
        { error: "Parent menu item must belong to the same navigation menu." },
        { status: 400 }
      );
    }
    if (parent.parentId) {
      return NextResponse.json(
        { error: "Submenus support up to one nested level." },
        { status: 400 }
      );
    }
  }

  let resolvedHref = data.href;
  if (data.pageId) {
    const linkedPage = await prisma.page.findUnique({
      where: { id: data.pageId },
      select: { id: true, slug: true, isHomepage: true },
    });
    if (!linkedPage) {
      return NextResponse.json({ error: "Linked page not found." }, { status: 404 });
    }
    if (!resolvedHref) {
      resolvedHref = linkedPage.isHomepage ? "/" : `/${linkedPage.slug}`;
    }
  }

  if (data.logoMediaId) {
    const logo = await prisma.media.findUnique({
      where: { id: data.logoMediaId },
      select: { id: true, mediaType: true },
    });
    if (!logo || logo.mediaType !== "IMAGE") {
      return NextResponse.json(
        { error: "Logo must reference an existing IMAGE media asset." },
        { status: 400 }
      );
    }
  }

  const created = await prisma.$transaction(async (tx) => {
    await ensureNavigationPublishBaseline(user.id, tx);

    const maxSort = await tx.navigationItem.aggregate({
      where: { menuId: menu.id, parentId: data.parentId ?? null },
      _max: { sortOrder: true },
    });

    const item = await tx.navigationItem.create({
      data: {
        menuId: menu.id,
        parentId: data.parentId ?? null,
        pageId: data.pageId ?? null,
        label: data.label,
        href: resolvedHref,
        actionType: data.actionType,
        modalTarget: data.modalTarget ?? null,
        description: data.description ?? null,
        badge: data.badge ?? null,
        iconName: data.iconName ?? null,
        logoMediaId: data.logoMediaId ?? null,
        sortOrder: (maxSort._max.sortOrder || 0) + 1,
        isEnabled: data.isEnabled,
        showOnDesktop: data.showOnDesktop,
        showOnMobile: data.showOnMobile,
        openInNewTab: data.openInNewTab,
        updatedById: user.id,
      },
      include: {
        page: { select: { id: true, title: true, slug: true, status: true } },
        logoMedia: { select: { id: true, filename: true, url: true, altText: true } },
      },
    });

    await createContentRevision(tx, {
      entityType: "NAVIGATION_ITEM",
      entityId: item.id,
      navigationItemId: item.id,
      snapshot: item,
      changeNote: data.changeNote || `Created nav item (${item.label})`,
      createdById: user.id,
    });

    await syncNavigationDraftSnapshot(user.id, tx);

    return item;
  });

  return NextResponse.json(
    { item: created },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
