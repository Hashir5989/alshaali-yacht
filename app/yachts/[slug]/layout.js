import { yachts } from "@/data/yachts";
import prisma from "@/lib/prisma";

export async function generateMetadata({ params }) {
  const yacht =
    yachts.find((item) => item.slug === params.slug) ||
    await prisma.yacht.findFirst({
      where: { slug: params.slug, status: "PUBLISHED" },
      select: { name: true, shortDescription: true, sourceUrl: true },
    }).catch(() => null);
  if (!yacht) return {};

  return {
    title: `${yacht.name} | Al Shaali Marine`,
    description:
      yacht.overview ||
      yacht.shortDescription ||
      yacht.tagline ||
      yacht.name,
    alternates: {
      canonical: `/yachts/${yacht.slug}`,
    },
  };
}

export default function YachtDetailLayout({ children }) {
  return children;
}
