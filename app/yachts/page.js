"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";
import { yachts as staticYachts } from "@/data/yachts";

export default function YachtCollectionPage() {
  const [yachts, setYachts] = useState(staticYachts);

  useEffect(() => {
    fetch("/api/yachts")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.yachts?.length) return;
        setYachts(data.yachts.map((item) => ({
          id: item.id,
          slug: item.slug,
          name: item.name,
          category: item.category?.name || "Yacht",
          tagline: item.shortDescription || "Content required from client",
          heroImage: item.featuredImageUrl || "/media/yachts/asmaraty-77.jpg",
        })));
      })
      .catch(() => {});
  }, []);

  return (
    <PublicPageChrome>
      <section className="border-b border-[#E5E5E5] px-6 pt-32 pb-16 lg:px-12 lg:pb-20">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Al Shaali Marine Fleet</p>
            <h1 className="mt-5 max-w-5xl text-5xl font-light leading-[0.98] tracking-tight sm:text-7xl">Yachts &amp; boats,<br />built in Ajman.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-12 lg:px-12 lg:py-16">
        <div className="space-y-12">
          {yachts.map((yacht, index) => (
            <PremiumReveal key={yacht.id || yacht.slug} delay={(index % 3) * 0.06}>
              <article className="grid grid-cols-1 items-stretch gap-0 border-t border-[#E5E5E5] pt-8 lg:grid-cols-[1.35fr_0.65fr]">
                <Link href={`/yachts/${yacht.slug}`} className={`group relative block overflow-hidden ${index % 2 ? "lg:col-start-2" : ""}`}>
                  <div className="aspect-[16/10] w-full overflow-hidden">
                    <img src={yacht.heroImage} alt={yacht.name} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                </Link>
                <div className="flex flex-col justify-between bg-[#F4F4F2] p-7 sm:p-10">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.28em] text-[#777777]">{yacht.category}</p>
                    <h2 className="mt-4 text-3xl font-light leading-tight sm:text-4xl">{yacht.name}</h2>
                    <p className="mt-5 max-w-md text-sm leading-7 text-[#777777]">{yacht.tagline}</p>
                  </div>
                  <Link href={`/yachts/${yacht.slug}`} className="mt-10 inline-flex w-fit items-center gap-3 text-[11px] uppercase tracking-[0.22em]">Explore vessel <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            </PremiumReveal>
          ))}
        </div>
      </section>
    </PublicPageChrome>
  );
}
