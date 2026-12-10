import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");

  const where = {
    status: "PUBLISHED",
    ...(category
      ? { category: { slug: category } }
      : {}),
  };

  const [yachts, categories] = await Promise.all([
    prisma.yacht.findMany({
      where,
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      include: { category: true },
    }),
    prisma.yachtCategory.findMany({
      where: { status: "PUBLISHED" },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
  ]);

  return NextResponse.json(
    { yachts, categories },
    { status: 200, headers: { "Cache-Control": "no-store" } }
  );
}
