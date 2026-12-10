import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { PERMISSIONS, requireApiPermission } from "@/lib/auth/rbac";

export async function GET() {
  const { errorResponse } = await requireApiPermission(PERMISSIONS.USERS_MANAGE);
  if (errorResponse) return errorResponse;

  const roles = await prisma.role.findMany({
    select: {
      id: true,
      name: true,
      description: true,
      _count: { select: { users: true, rolePermissions: true } },
    },
    orderBy: { name: "asc" },
  });

  return NextResponse.json(
    { roles },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
