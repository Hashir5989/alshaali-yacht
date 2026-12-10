import { redirect } from "next/navigation";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import AdminShell from "@/components/admin/AdminShell";

export default async function ProtectedAdminLayout({ children }) {
  const user = await getCurrentAdminUser();
  if (!user) {
    redirect("/admin/login");
  }

  if (!hasPermission(user, PERMISSIONS.DASHBOARD_VIEW)) {
    redirect("/admin/login");
  }

  return <AdminShell user={user}>{children}</AdminShell>;
}
