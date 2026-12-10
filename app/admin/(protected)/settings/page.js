import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import SettingsManagerClient from "@/components/admin/SettingsManagerClient";

export default async function AdminSettingsPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.SETTINGS_MANAGE)) {
    redirect("/admin");
  }

  const [footerSetting, headerSetting, revisions] = await Promise.all([
    prisma.websiteSetting.findUnique({ where: { key: "footer" } }),
    prisma.websiteSetting.findUnique({ where: { key: "header" } }),
    prisma.contentRevision.findMany({
      where: { entityType: "WEBSITE_SETTING" },
      take: 25,
      orderBy: { createdAt: "desc" },
      include: { createdBy: { select: { id: true, name: true, email: true } } },
    }),
  ]);

  return (
    <SettingsManagerClient
      initialFooter={footerSetting}
      initialHeader={headerSetting}
      initialRevisions={revisions}
      canUploadMedia={hasPermission(user, PERMISSIONS.MEDIA_UPLOAD)}
    />
  );
}
