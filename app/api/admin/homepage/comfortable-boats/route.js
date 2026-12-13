import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";
import {
  DEFAULT_COMFORTABLE_BOATS,
  HOMEPAGE_CACHE_TAGS,
} from "@/lib/cms/homepage";
import { revalidateHomepageTags } from "@/lib/cms/revalidate";

const SETTING_KEY = "comfortable_boats";

function sanitizeBoatsPayload(raw) {
  const input = raw && typeof raw === "object" ? raw : {};
  const boats = Array.isArray(input.boats)
    ? input.boats.map((b, idx) => ({
        id: String(b?.id || `boat-${idx + 1}`),
        slug: String(b?.slug || ""),
        name: String(b?.name || ""),
        division: String(b?.division || ""),
        badge: String(b?.badge || ""),
        lengthLabel: String(b?.lengthLabel || ""),
        description: String(b?.description || ""),
        imageUrl: String(b?.imageUrl || ""),
        imageAlt: String(b?.imageAlt || b?.name || ""),
        href: String(b?.href || "/yachts"),
        sourceUrl: String(b?.sourceUrl || ""),
      }))
    : DEFAULT_COMFORTABLE_BOATS.boats;

  return {
    isEnabled: input.isEnabled !== undefined ? Boolean(input.isEnabled) : true,
    tagline: String(input.tagline ?? DEFAULT_COMFORTABLE_BOATS.tagline),
    title: String(input.title ?? DEFAULT_COMFORTABLE_BOATS.title),
    subtitle: String(input.subtitle ?? DEFAULT_COMFORTABLE_BOATS.subtitle),
    viewAllLabel: String(
      input.viewAllLabel ?? DEFAULT_COMFORTABLE_BOATS.viewAllLabel
    ),
    viewAllHref: String(
      input.viewAllHref ?? DEFAULT_COMFORTABLE_BOATS.viewAllHref
    ),
    boats,
  };
}

export async function PATCH(request) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SECTIONS_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const draftValue = sanitizeBoatsPayload(body?.draftValue);

  const existing = await prisma.websiteSetting.findUnique({
    where: { key: SETTING_KEY },
  });

  const setting = existing
    ? await prisma.websiteSetting.update({
        where: { key: SETTING_KEY },
        data: {
          draftValue,
          updatedById: user.id,
        },
      })
    : await prisma.websiteSetting.create({
        data: {
          key: SETTING_KEY,
          draftValue,
          publishedValue: DEFAULT_COMFORTABLE_BOATS,
          updatedById: user.id,
        },
      });

  return NextResponse.json(
    { setting },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
  const { user, errorResponse } = await requireApiPermission(
    PERMISSIONS.SECTIONS_PUBLISH
  );
  if (errorResponse) return errorResponse;

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const existing = await prisma.websiteSetting.findUnique({
    where: { key: SETTING_KEY },
  });

  const nextValue = sanitizeBoatsPayload(
    body?.draftValue || existing?.draftValue || DEFAULT_COMFORTABLE_BOATS
  );

  const setting = existing
    ? await prisma.websiteSetting.update({
        where: { key: SETTING_KEY },
        data: {
          draftValue: nextValue,
          publishedValue: nextValue,
          updatedById: user.id,
        },
      })
    : await prisma.websiteSetting.create({
        data: {
          key: SETTING_KEY,
          draftValue: nextValue,
          publishedValue: nextValue,
          updatedById: user.id,
        },
      });

  revalidateHomepageTags([
    HOMEPAGE_CACHE_TAGS.HOMEPAGE,
    HOMEPAGE_CACHE_TAGS.COMFORTABLE_BOATS,
  ]);

  return NextResponse.json(
    { setting },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
