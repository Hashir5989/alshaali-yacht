import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { createContentRevision } from "@/lib/revisions";
import {
  NAVIGATION_SETTING_KEY,
  buildRawNavigationSnapshot,
} from "@/lib/cms/navigation";
import { SITE_CACHE_TAGS } from "@/lib/cms/site";
import { revalidateSiteChromeTags } from "@/lib/cms/revalidate";

export async function POST(request) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.NAVIGATION_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const headerMenu = await prisma.navigationMenu.findUnique({
    where: { location: "HEADER" },
    select: { id: true },
  });

  const result = await prisma.$transaction(async (tx) => {
    const existingSetting = await tx.websiteSetting.findUnique({
      where: { key: NAVIGATION_SETTING_KEY },
    });

    const snapshot = await buildRawNavigationSnapshot(tx);

    if (headerMenu) {
      await createContentRevision(tx, {
        entityType: "NAVIGATION_MENU",
        entityId: headerMenu.id,
        snapshot: {
          previousPublished: existingSetting?.publishedValue || null,
          publishedSnapshot: snapshot,
        },
        changeNote:
          (typeof body?.changeNote === "string" && body.changeNote.trim()) ||
          "Published navigation menus",
        createdById: user.id,
      });
    }

    const updated = existingSetting
      ? await tx.websiteSetting.update({
          where: { key: NAVIGATION_SETTING_KEY },
          data: {
            draftValue: snapshot,
            publishedValue: snapshot,
            updatedById: user.id,
          },
        })
      : await tx.websiteSetting.create({
          data: {
            key: NAVIGATION_SETTING_KEY,
            draftValue: snapshot,
            publishedValue: snapshot,
            updatedById: user.id,
          },
        });

    return updated;
  });

  revalidateSiteChromeTags([SITE_CACHE_TAGS.NAVIGATION]);

  return NextResponse.json(
    {
      published: true,
      publishedAt: result.updatedAt,
      hasUnpublishedChanges: false,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
