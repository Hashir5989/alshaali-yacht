import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import { validateSettingValue } from "@/lib/validators/settings";
import { createContentRevision } from "@/lib/revisions";

const ALLOWED_KEYS = new Set(["footer", "header"]);

export async function GET(_request, { params }) {
  const { errorResponse } = await requireApiPermission(
    PERMISSIONS.SETTINGS_MANAGE
  );
  if (errorResponse) return errorResponse;

  if (!ALLOWED_KEYS.has(params.key)) {
    return NextResponse.json({ error: "Setting key not found." }, { status: 404 });
  }

  const setting = await prisma.websiteSetting.findUnique({
    where: { key: params.key },
    include: {
      updatedBy: { select: { id: true, name: true, email: true } },
    },
  });

  if (!setting) {
    return NextResponse.json({ error: "Setting not found." }, { status: 404 });
  }

  const revisions = await prisma.contentRevision.findMany({
    where: { entityType: "WEBSITE_SETTING", entityId: setting.id },
    take: 20,
    orderBy: { createdAt: "desc" },
    include: { createdBy: { select: { id: true, name: true, email: true } } },
  });

  return NextResponse.json(
    { setting, revisions },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function PATCH(request, { params }) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SETTINGS_MANAGE
  );
  if (errorResponse) return errorResponse;

  if (!ALLOWED_KEYS.has(params.key)) {
    return NextResponse.json({ error: "Setting key not found." }, { status: 404 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const existing = await prisma.websiteSetting.findUnique({
    where: { key: params.key },
  });
  if (!existing) {
    return NextResponse.json({ error: "Setting not found." }, { status: 404 });
  }

  const validation = validateSettingValue(params.key, body?.draftValue);
  if (!validation.success) {
    return NextResponse.json(
      {
        error: "Settings validation failed.",
        details: validation.error.flatten?.() || validation.error.message,
      },
      { status: 400 }
    );
  }

  const changeNote =
    typeof body?.changeNote === "string" && body.changeNote.trim()
      ? body.changeNote.trim().slice(0, 240)
      : `Pre-edit ${params.key} settings snapshot`;

  const updated = await prisma.$transaction(async (tx) => {
    await createContentRevision(tx, {
      entityType: "WEBSITE_SETTING",
      entityId: existing.id,
      websiteSettingId: existing.id,
      snapshot: {
        key: existing.key,
        draftValue: existing.draftValue,
        publishedValue: existing.publishedValue,
      },
      changeNote,
      createdById: user.id,
    });

    return tx.websiteSetting.update({
      where: { id: existing.id },
      data: {
        draftValue: validation.data,
        updatedById: user.id,
      },
      include: {
        updatedBy: { select: { id: true, name: true, email: true } },
      },
    });
  });

  return NextResponse.json(
    { setting: updated },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
