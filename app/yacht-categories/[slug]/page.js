import Link from "next/link";
import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

const names = {
  "as-series": "AS Series",
  "glory-series": "Glory Series",
  "worrior-series": "Warrior",
  "dolphin-series": "Dolphin",
  "shark-series": "Shark",
  "canary-series": "Canary",
  "ferry-series": "Metro",
  "speed-boat-series": "Shadow",
};

export function generateMetadata({ params }) {
  const name = names[params.slug];
  if (!name) return {};
  return { title: `${name} | Al Shaali Marine`, description: `${name} yacht category`, alternates: { canonical: `/yacht-categories/${params.slug}` } };
}

export default async function YachtCategoryPage({ params }) {
  const dbCategory = await prisma.yachtCategory.findFirst({
    where: { slug: params.slug, status: "PUBLISHED" },
    include: { yachts: { where: { status: "PUBLISHED" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
  }).catch(() => null);
  const name = dbCategory?.name || names[params.slug];
  if (!name) notFound();

  return (
    <PublicPageChrome dark>
      <section className="border-b border-white/10 px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-white/55">Yacht Category</p>
            <h1 className="mt-6 text-6xl font-light leading-[0.92] sm:text-8xl">{name}</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-14 lg:px-12 lg:py-20">
        {dbCategory?.yachts?.length ? (
          <div className="grid grid-cols-1 gap-px bg-white/10 md:grid-cols-2">
            {dbCategory.yachts.map((yacht, index) => (
              <PremiumReveal key={yacht.id} delay={(index % 2) * 0.08} className="bg-[#202020] p-6 sm:p-8">
                <Link href={`/yachts/${yacht.slug}`} className="group block">
                  <div className="aspect-[16/10] overflow-hidden">
                    <img src={yacht.featuredImageUrl || "/media/yachts/asmaraty-77.jpg"} alt={yacht.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                  <h2 className="mt-6 text-3xl font-light">{yacht.name}</h2>
                  <p className="mt-3 text-sm text-white/60">{yacht.shortDescription || "Content required from client"}</p>
                </Link>
              </PremiumReveal>
            ))}
          </div>
        ) : (
          <div className="flex min-h-[300px] items-center justify-between border-t border-white/10">
            <p className="text-lg text-white/60">Content required from client</p>
            <Link href="/yachts" className="text-[11px] uppercase tracking-[0.22em]">View fleet →</Link>
          </div>
        )}
      </section>
    </PublicPageChrome>
  );
}
