import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import prisma from "@/lib/prisma";
import {
  hasPermission,
  PERMISSIONS,
  requireApiPermission,
  serializeAdminUser,
} from "@/lib/auth/rbac";
import { createUserSchema } from "@/lib/validators/users";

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

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.USERS_MANAGE);
  if (errorResponse) return errorResponse;

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: [{ createdAt: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        updatedAt: true,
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
    }),
    prisma.role.findMany({
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        description: true,
        _count: { select: { users: true, rolePermissions: true } },
      },
    }),
  ]);

  return NextResponse.json(
    {
      users: users.map(serializeAdminUser),
      roles,
    },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request) {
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

  const parsed = createUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed.", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;

  const existingEmail = await prisma.user.findFirst({
    where: { email: { equals: d.email, mode: "insensitive" } },
    select: { id: true },
  });
  if (existingEmail) {
    return NextResponse.json(
      { error: "A user with this email already exists." },
      { status: 409 }
    );
  }

  const roleRecord = await prisma.role.findUnique({
    where: { name: d.roleName },
    include: {
      rolePermissions: {
        include: { permission: { select: { key: true } } },
      },
    },
  });
  if (!roleRecord) {
    return NextResponse.json({ error: "Role not found." }, { status: 404 });
  }

  if (!actorCanAssignRole(actor, roleRecord)) {
    return NextResponse.json(
      { error: "You cannot assign a role with permissions you do not possess." },
      { status: 403 }
    );
  }

  const passwordHash = await bcrypt.hash(d.password, 12);

  const created = await prisma.user.create({
    data: {
      name: d.name,
      email: d.email,
      passwordHash,
      roleId: roleRecord.id,
      isActive: d.isActive,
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
    { user: serializeAdminUser(created) },
    { status: 201, headers: { "Cache-Control": "no-store" } }
  );
}
