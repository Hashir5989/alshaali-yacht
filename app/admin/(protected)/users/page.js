import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
  serializeAdminUser,
} from "@/lib/auth/rbac";
import UsersManagerClient from "@/components/admin/UsersManagerClient";

export default async function AdminUsersPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.USERS_MANAGE)) {
    redirect("/admin");
  }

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

  return (
    <UsersManagerClient
      currentUser={user}
      initialUsers={users.map(serializeAdminUser)}
      roles={roles}
    />
  );
}
