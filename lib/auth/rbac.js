import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth/session";

export const PERMISSIONS = {
  DASHBOARD_VIEW: "dashboard.view",
  PAGES_READ: "pages.read",
  PAGES_WRITE: "pages.write",
  PAGES_PUBLISH: "pages.publish",
  PAGES_DELETE: "pages.delete",
  SECTIONS_MANAGE: "sections.manage",
  SECTIONS_PUBLISH: "sections.publish",
  MEDIA_READ: "media.read",
  MEDIA_UPLOAD: "media.upload",
  MEDIA_DELETE: "media.delete",
  NAVIGATION_MANAGE: "navigation.manage",
  SETTINGS_MANAGE: "settings.manage",
  SEO_MANAGE: "seo.manage",
  JOURNAL_MANAGE: "journal.manage",
  TESTIMONIALS_MANAGE: "testimonials.manage",
  USERS_MANAGE: "users.manage",
};

export function serializeAdminUser(user) {
  if (!user) return null;
  const permissions = (user.role?.rolePermissions || []).map(
    (rp) => rp.permission.key
  );
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role?.name || null,
    roleDescription: user.role?.description || null,
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
    permissions,
  };
}

export async function getAdminUserById(userId) {
  if (!userId) return null;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      isActive: true,
      lastLoginAt: true,
      createdAt: true,
      role: {
        select: {
          id: true,
          name: true,
          description: true,
          rolePermissions: {
            select: {
              permission: {
                select: { key: true },
              },
            },
          },
        },
      },
    },
  });

  if (!user || !user.isActive || !user.role) {
    return null;
  }

  return serializeAdminUser(user);
}

export async function getCurrentAdminUser() {
  const cookieStore = cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = await verifySessionToken(token);
  if (!payload?.sub) return null;

  return getAdminUserById(payload.sub);
}

export function hasPermission(user, permissionKey) {
  if (!user || !Array.isArray(user.permissions)) return false;
  if (user.role === "SUPER_ADMIN") return true;
  return user.permissions.includes(permissionKey);
}

export async function requireApiAuth() {
  const user = await getCurrentAdminUser();
  if (!user) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  return { user, errorResponse: null };
}

export async function requireApiPermission(permissionKey) {
  const { user, errorResponse } = await requireApiAuth();
  if (errorResponse) {
    return { user: null, errorResponse };
  }
  if (!hasPermission(user, permissionKey)) {
    return {
      user: null,
      errorResponse: NextResponse.json(
        { error: "You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }
  return { user, errorResponse: null };
}

/**
 * Prevents deactivating, demoting, or deleting the last active SUPER_ADMIN.
 */
export async function assertNotLastActiveSuperAdmin(
  targetUserId,
  { nextRoleName, nextIsActive, isDelete = false } = {}
) {
  const target = await prisma.user.findUnique({
    where: { id: targetUserId },
    select: {
      id: true,
      isActive: true,
      role: { select: { name: true } },
    },
  });

  if (!target) {
    return { ok: false, status: 404, error: "User not found." };
  }

  const isCurrentlyActiveSuperAdmin =
    target.isActive && target.role?.name === "SUPER_ADMIN";

  if (!isCurrentlyActiveSuperAdmin) {
    return { ok: true };
  }

  const wouldRemoveSuperAdmin =
    isDelete ||
    nextIsActive === false ||
    (nextRoleName !== undefined && nextRoleName !== "SUPER_ADMIN");

  if (!wouldRemoveSuperAdmin) {
    return { ok: true };
  }

  const otherActiveSuperAdmins = await prisma.user.count({
    where: {
      id: { not: targetUserId },
      isActive: true,
      role: { name: "SUPER_ADMIN" },
    },
  });

  if (otherActiveSuperAdmins === 0) {
    return {
      ok: false,
      status: 409,
      error: "Cannot deactivate, demote, or delete the last active Super Admin.",
    };
  }

  return { ok: true };
}
