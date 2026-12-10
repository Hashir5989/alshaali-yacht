import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import {
  getCurrentAdminUser,
  hasPermission,
  PERMISSIONS,
} from "@/lib/auth/rbac";
import TestimonialsManagerClient from "@/components/admin/TestimonialsManagerClient";

export default async function AdminTestimonialsPage() {
  const user = await getCurrentAdminUser();
  if (!user || !hasPermission(user, PERMISSIONS.TESTIMONIALS_MANAGE)) {
    redirect("/admin");
  }

  const limit = 12;
  const [testimonials, total] = await Promise.all([
    prisma.testimonial.findMany({
      take: limit,
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      include: {
        updatedBy: { select: { id: true, name: true } },
      },
    }),
    prisma.testimonial.count(),
  ]);

  return (
    <TestimonialsManagerClient
      initialTestimonials={testimonials}
      initialPagination={{
        page: 1,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      }}
    />
  );
}
