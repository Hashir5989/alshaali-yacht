import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import YachtsManagerClient from "@/components/admin/YachtsManagerClient";

export default async function AdminYachtsPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin");
  }

  const [yachts, categories] = await Promise.all([
    prisma.yacht.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { category: true },
    }),
    prisma.yachtCategory.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { _count: { select: { yachts: true } } },
    }),
  ]);

  return (
    <YachtsManagerClient
      user={user}
      initialYachts={yachts}
      initialCategories={categories}
    />
  );
}
