import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { validateSettingValue } from "@/lib/validators/settings";
import { createContentRevision } from "@/lib/revisions";
import { SITE_CACHE_TAGS } from "@/lib/cms/site";
import { revalidateSiteChromeTags } from "@/lib/cms/revalidate";

const ALLOWED_KEYS = new Set(["footer", "header"]);

export async function POST(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SETTINGS_MANAGE
  );
  if (errorResponse) return errorResponse;

  if (!ALLOWED_KEYS.has(params.key)) {
    return NextResponse.json({ error: "Setting key not found." }, { status: 404 });
  }

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const existing = await prisma.websiteSetting.findUnique({
    where: { key: params.key },
  });
  if (!existing) {
    return NextResponse.json({ error: "Setting not found." }, { status: 404 });
  }

  const validation = validateSettingValue(params.key, existing.draftValue);
  if (!validation.success) {
    return NextResponse.json(
      {
        error: "Cannot publish invalid settings draft.",
        details: validation.error.flatten?.() || validation.error.message,
      },
      { status: 400 }
    );
  }

  const published = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "WEBSITE_SETTING",
      entityId: existing.id,
      websiteSettingId: existing.id,
      snapshot: {
        key: existing.key,
        draftValue: existing.draftValue,
        publishedValue: existing.publishedValue,
      },
      changeNote:
        (typeof body?.changeNote === "string" && body.changeNote.trim()) ||
        `Published ${params.key} settings`,
      createdById: user.id,
    });

    return tx.websiteSetting.update({
      where: { id: existing.id },
      data: {
        publishedValue: validation.data,
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
      },
    });
  });

  revalidateSiteChromeTags([SITE_CACHE_TAGS.SETTINGS]);

  return NextResponse.json(
    { setting: published },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
