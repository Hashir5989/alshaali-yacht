import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import PagesManagerClient from "@/components/admin/PagesManagerClient";

export default async function AdminPagesDirectoryPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin");
  }

  const pages = await prisma.page.findMany({
    orderBy: [{ isHomepage: "desc" }, { updatedAt: "desc" }],
    include: {
      _count: { select: { sections: true, revisions: true } },
    },
  });

  return <PagesManagerClient user={user} initialPages={pages} />;
}
