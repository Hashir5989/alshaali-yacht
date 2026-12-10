import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import {
  assertNotLastActiveSuperAdmin,
  hasPermission,
  PERMISSIONS,
  requireApiPermission,
  serializeAdminUser,
} from "@/lib/auth/rbac";
import { updateUserSchema } from "@/lib/validators/users";

function actorCanAssignRole(actor, roleRecord) {
  if (!actor || !roleRecord) return false;
  if (roleRecord.name === "SUPER_ADMIN" && actor.role !== "SUPER_ADMIN") {
    return false;
  }
  const requiredPerms = (roleRecord.rolePermissions || []).map(
    (rp) => rp.permission.key
  );
  return requiredPerms.every((key) => hasPermission(actor, key));
}

export async function PATCH(request, { params }) {
  const { user: actor, errorResponse } = await requireApiPermission(
    PERMISSIONS.USERS_MANAGE
  );
  if (errorResponse) return errorResponse;

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const parsed = updateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const existing = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      role: {
        include: {
          rolePermissions: { include: { permission: { select: { key: true } } } },
        },
      },
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (!actorCanAssignRole(actor, existing.role)) {
    return NextResponse.json(
      { error: "You cannot modify a user with higher privileges than your own." },
      { status: 403 }
    );
  }

  const d = parsed.data;
  const nextRoleName = d.roleName ?? existing.role.name;
  const nextIsActive = d.isActive ?? existing.isActive;

  if (existing.id === actor.id) {
    if (nextIsActive === false) {
      return NextResponse.json(
        { error: "You cannot deactivate your own account." },
        { status: 409 }
      );
    }
    if (nextRoleName !== existing.role.name) {
      return NextResponse.json(
        { error: "You cannot change your own role." },
        { status: 409 }
      );
    }
  }

  let nextRoleId = existing.roleId;
  if (d.roleName && d.roleName !== existing.role.name) {
    const nextRole = await prisma.role.findUnique({
      where: { name: d.roleName },
      include: {
        rolePermissions: { include: { permission: { select: { key: true } } } },
      },
    });
    if (!nextRole) {
      return NextResponse.json({ error: "Role not found." }, { status: 404 });
    }
    if (!actorCanAssignRole(actor, nextRole)) {
      return NextResponse.json(
        { error: "You cannot assign a role with permissions you do not possess." },
        { status: 403 }
      );
    }
    nextRoleId = nextRole.id;
  }

  if (d.email && d.email.toLowerCase() !== existing.email.toLowerCase()) {
    const conflict = await prisma.user.findFirst({
      where: {
        email: { equals: d.email, mode: "insensitive" },
        id: { not: existing.id },
      },
      select: { id: true },
    });
    if (conflict) {
      return NextResponse.json(
        { error: "A user with this email already exists." },
        { status: 409 }
      );
    }
  }

  const guard = await assertNotLastActiveSuperAdmin(existing.id, {
    nextRoleName,
    nextIsActive,
  });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  let passwordHashUpdate = {};
  if (d.newPassword) {
    passwordHashUpdate = { passwordHash: await bcrypt.hash(d.newPassword, 12) };
  }

  const updated = await prisma.user.update({
    where: { id: existing.id },
    data: {
      name: d.name ?? existing.name,
      email: d.email ?? existing.email,
      roleId: nextRoleId,
      isActive: nextIsActive,
      ...passwordHashUpdate,
    },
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
            select: { permission: { select: { key: true } } },
          },
        },
      },
    },
  });

  return NextResponse.json(
    { user: serializeAdminUser(updated) },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function DELETE(_request, { params }) {
  const { user: actor, errorResponse } = await requireApiPermission(
    PERMISSIONS.USERS_MANAGE
  );
  if (errorResponse) return errorResponse;

  const existing = await prisma.user.findUnique({
    where: { id: params.id },
    include: {
      role: {
        include: {
          rolePermissions: { include: { permission: { select: { key: true } } } },
        },
      },
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "User not found." }, { status: 404 });
  }

  if (existing.id === actor.id) {
    return NextResponse.json(
      { error: "You cannot delete your own active account." },
      { status: 409 }
    );
  }

  if (!actorCanAssignRole(actor, existing.role)) {
    return NextResponse.json(
      { error: "You cannot delete a user with higher privileges than your own." },
      { status: 403 }
    );
  }

  const guard = await assertNotLastActiveSuperAdmin(existing.id, {
    isDelete: true,
  });
  if (!guard.ok) {
    return NextResponse.json({ error: guard.error }, { status: guard.status });
  }

  await prisma.user.delete({ where: { id: existing.id } });

  return NextResponse.json(
    { ok: true, deletedId: existing.id },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
