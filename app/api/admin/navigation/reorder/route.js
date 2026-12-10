import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { reorderNavItemsSchema } from "@/lib/validators/navigation";
import { createContentRevision } from "@/lib/revisions";
import {
  ensureNavigationPublishBaseline,
  syncNavigationDraftSnapshot,
} from "@/lib/cms/navigation";

export async function PATCH(request) {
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

  const parsed = reorderNavItemsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { menuId, parentId, orderedIds } = parsed.data;

  const siblings = await prisma.navigationItem.findMany({
    where: { menuId, parentId: parentId ?? null },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: { id: true, label: true, sortOrder: true },
  });

  const existingIds = siblings.map((s) => s.id);
  const requestedSet = new Set(orderedIds);

  if (
    requestedSet.size !== existingIds.length ||
    !existingIds.every((id) => requestedSet.has(id))
  ) {
    return NextResponse.json(
      { error: "orderedIds must include every item in this menu group exactly once." },
      { status: 400 }
    );
  }

  const updatedItems = await prisma.$transaction(async (tx) => {
    await ensureNavigationPublishBaseline(user.id, tx);

    await createContentRevision(tx, {
      entityType: "NAVIGATION_MENU",
      entityId: menuId,
      snapshot: { menuId, parentId: parentId ?? null, previousOrder: siblings },
      changeNote: "Pre-reorder navigation menu snapshot",
      createdById: user.id,
    });

    for (let i = 0; i < orderedIds.length; i += 1) {
      await tx.navigationItem.update({
        where: { id: orderedIds[i] },
        data: { sortOrder: i + 1, updatedById: user.id },
      });
    }

    await syncNavigationDraftSnapshot(user.id, tx);

    return tx.navigationItem.findMany({
      where: { menuId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        page: { select: { id: true, title: true, slug: true, status: true } },
        logoMedia: { select: { id: true, filename: true, url: true, altText: true } },
      },
    });
  });

  return NextResponse.json(
    { items: updatedItems },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
