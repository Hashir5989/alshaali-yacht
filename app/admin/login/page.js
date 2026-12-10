import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentAdminUser } from "@/lib/auth/rbac";
import LoginForm from "@/components/admin/LoginForm";

export default async function AdminLoginPage() {
  const user = await getCurrentAdminUser();
  if (user) {
    redirect("/admin");
  }

  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F4F4F2]" />}>
      <LoginForm />
    </Suspense>
  );
}
