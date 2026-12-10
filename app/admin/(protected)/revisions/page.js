import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import RevisionsClient from "@/components/admin/RevisionsClient";

export default async function AdminRevisionsPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) {
    redirect("/admin");
  }

  const revisions = await prisma.contentRevision.findMany({
    take: 50,
    orderBy: { createdAt: "desc" },
    include: {
      createdBy: { select: { id: true, name: true, email: true } },
      page: { select: { id: true, title: true, slug: true } },
      pageSection: { select: { id: true, sectionKey: true, sectionType: true } },
    },
  });

  return <RevisionsClient user={user} initialRevisions={revisions} />;
}
