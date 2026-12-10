import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import { getCurrentAdminUser, hasPermission, PERMISSIONS } from "@/lib/auth/rbac";
import EnquiriesManagerClient from "@/components/admin/EnquiriesManagerClient";

export default async function EnquiriesAdminPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.PAGES_READ)) redirect("/admin");
  const enquiries = await prisma.enquiry.findMany({ orderBy: { createdAt: "desc" } });
  return <EnquiriesManagerClient initialEnquiries={enquiries} />;
}
