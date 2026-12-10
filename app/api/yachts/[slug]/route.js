import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(_request, { params }) {
  const yacht = await prisma.yacht.findFirst({
    where: {
      slug: params.slug,
      status: "PUBLISHED",
    },
    include: { category: true },
  });

  if (!yacht) {
    return NextResponse.json({ error: "Yacht not found." }, { status: 404 });
  }

  return NextResponse.json(
    { yacht },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
