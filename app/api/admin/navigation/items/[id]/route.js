import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { updateNavItemSchema } from "@/lib/validators/navigation";
import { createContentRevision } from "@/lib/revisions";
import {
  ensureNavigationPublishBaseline,
  syncNavigationDraftSnapshot,
} from "@/lib/cms/navigation";

export async function PATCH(request, { params }) {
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

  const parsed = updateNavItemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.navigationItem.findUnique({
    where: { id: params.id },
    include: { children: { select: { id: true } } },
  });
  if (!existing) {
    return NextResponse.json(
      { error: "Navigation item not found." },
      { status: 404 }
    );
  }

  const d = parsed.data;
  const nextParentId = d.parentId !== undefined ? d.parentId : existing.parentId;
  const nextActionType = d.actionType ?? existing.actionType;
  const nextPageId = d.pageId !== undefined ? d.pageId : existing.pageId;
  let nextHref = d.href !== undefined ? d.href : existing.href;
  const nextModalTarget =
    d.modalTarget !== undefined ? d.modalTarget : existing.modalTarget;

  if (nextParentId) {
    if (nextParentId === existing.id) {
      return NextResponse.json(
        { error: "A navigation item cannot be its own parent." },
        { status: 400 }
      );
    }
    if (existing.children.length > 0) {
      return NextResponse.json(
        { error: "Cannot nest an item that already has submenu children." },
        { status: 400 }
      );
    }
    const parent = await prisma.navigationItem.findUnique({
      where: { id: nextParentId },
      select: { id: true, menuId: true, parentId: true },
    });
    if (!parent || parent.menuId !== existing.menuId) {
      return NextResponse.json(
        { error: "Parent item must belong to the same menu." },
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

  if (nextPageId) {
    const linkedPage = await prisma.page.findUnique({
      where: { id: nextPageId },
      select: { id: true, slug: true, isHomepage: true },
    });
    if (!linkedPage) {
      return NextResponse.json({ error: "Linked page not found." }, { status: 404 });
    }
    if (d.pageId && d.href === undefined && !nextHref) {
      nextHref = linkedPage.isHomepage ? "/" : `/${linkedPage.slug}`;
    }
  }

  if (d.logoMediaId) {
    const logo = await prisma.media.findUnique({
      where: { id: d.logoMediaId },
      select: { id: true, mediaType: true },
    });
    if (!logo || logo.mediaType !== "IMAGE") {
      return NextResponse.json(
        { error: "Logo must reference an existing IMAGE media asset." },
        { status: 400 }
      );
    }
  }

  if (nextActionType === "LINK" && !nextHref && !nextPageId) {
    return NextResponse.json(
      { error: "A destination URL or linked page is required for LINK items." },
      { status: 400 }
    );
  }
  if (nextActionType === "ANCHOR" && (!nextHref || !nextHref.includes("#"))) {
    return NextResponse.json(
      { error: "An anchor href (e.g. #about-us) is required for ANCHOR items." },
      { status: 400 }
    );
  }
  if (nextActionType === "MODAL" && !nextModalTarget) {
    return NextResponse.json(
      { error: "Modal target label is required for MODAL items." },
      { status: 400 }
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    await ensureNavigationPublishBaseline(user.id, tx);

    await createContentRevision(tx, {
      entityType: "NAVIGATION_ITEM",
      entityId: existing.id,
      navigationItemId: existing.id,
      snapshot: {
        menuId: existing.menuId,
        parentId: existing.parentId,
        pageId: existing.pageId,
        label: existing.label,
        href: existing.href,
        actionType: existing.actionType,
        modalTarget: existing.modalTarget,
        description: existing.description,
        badge: existing.badge,
        iconName: existing.iconName,
        logoMediaId: existing.logoMediaId,
        sortOrder: existing.sortOrder,
        isEnabled: existing.isEnabled,
        showOnDesktop: existing.showOnDesktop,
        showOnMobile: existing.showOnMobile,
        openInNewTab: existing.openInNewTab,
      },
      changeNote: d.changeNote || `Pre-edit nav item snapshot (${existing.label})`,
      createdById: user.id,
    });

    const item = await tx.navigationItem.update({
      where: { id: existing.id },
      data: {
        parentId: nextParentId,
        pageId: nextPageId,
        label: d.label ?? existing.label,
        href: nextHref,
        actionType: nextActionType,
        modalTarget: nextModalTarget,
        description: d.description !== undefined ? d.description : existing.description,
        badge: d.badge !== undefined ? d.badge : existing.badge,
        iconName: d.iconName !== undefined ? d.iconName : existing.iconName,
        logoMediaId: d.logoMediaId !== undefined ? d.logoMediaId : existing.logoMediaId,
        isEnabled: d.isEnabled !== undefined ? d.isEnabled : existing.isEnabled,
        showOnDesktop:
          d.showOnDesktop !== undefined ? d.showOnDesktop : existing.showOnDesktop,
        showOnMobile:
          d.showOnMobile !== undefined ? d.showOnMobile : existing.showOnMobile,
        openInNewTab:
          d.openInNewTab !== undefined ? d.openInNewTab : existing.openInNewTab,
        updatedById: user.id,
      },
      include: {
        page: { select: { id: true, title: true, slug: true, status: true } },
        logoMedia: { select: { id: true, filename: true, url: true, altText: true } },
      },
    });

    await syncNavigationDraftSnapshot(user.id, tx);

    return item;
  });

  return NextResponse.json(
    { item: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.NAVIGATION_MANAGE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.navigationItem.findUnique({
    where: { id: params.id },
    include: { children: { select: { id: true, label: true } } },
  });

  if (!existing) {
    return NextResponse.json(
      { error: "Navigation item not found." },
      { status: 404 }
    );
  }

  if (existing.children.length > 0) {
    return NextResponse.json(
      {
        error:
          "Cannot delete a navigation item that has submenu items. Delete or reassign child items first.",
        children: existing.children,
      },
      { status: 409 }
    );
  }

  await prisma.$transaction(async (tx) => {
    await ensureNavigationPublishBaseline(user.id, tx);

    await createContentRevision(tx, {
      entityType: "NAVIGATION_ITEM",
      entityId: existing.id,
      navigationItemId: null,
      snapshot: existing,
      changeNote: `Deleted nav item (${existing.label})`,
      createdById: user.id,
    });

    await tx.navigationItem.delete({ where: { id: existing.id } });
    await syncNavigationDraftSnapshot(user.id, tx);
  });

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
