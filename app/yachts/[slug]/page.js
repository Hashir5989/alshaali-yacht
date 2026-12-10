"use client";

import { useEffect, useState } from "react";
import { notFound } from "next/navigation";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";
import { yachts as staticYachts } from "@/data/yachts";

export default function YachtDetailPage({ params }) {
  const staticYacht = staticYachts.find((item) => item.slug === params.slug);
  const [yacht, setYacht] = useState(staticYacht);
  const [activeImage, setActiveImage] = useState(staticYacht?.heroImage || "/media/yachts/asmaraty-77.jpg");

  useEffect(() => {
    fetch(`/api/yachts/${params.slug}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!data?.yacht) return;
        const db = data.yacht;
        setYacht((current) => ({
          ...(current || {}),
          name: db.name,
          category: db.category?.name || current?.category,
          tagline: db.shortDescription || current?.tagline,
          overview: db.shortDescription || current?.overview,
          description: db.description || current?.description,
          heroImage: db.featuredImageUrl || current?.heroImage || "/media/yachts/asmaraty-77.jpg",
          gallery: Array.isArray(db.gallery) && db.gallery.length ? db.gallery : current?.gallery || [],
          specifications: Array.isArray(db.specifications) ? db.specifications : current?.specifications || [],
        }));
      })
      .catch(() => {});
  }, [params.slug]);

  if (!staticYacht && !yacht) notFound();
  const gallery = yacht?.gallery?.length ? yacht.gallery : [{ url: activeImage, title: yacht?.name }];

  return (
    <PublicPageChrome>
      <section className="relative h-[78vh] overflow-hidden bg-[#202020] text-white">
        <img src={activeImage} alt={yacht?.name || "Yacht"} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#202020] via-transparent to-black/20" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-end px-6 pb-12 lg:px-12 lg:pb-16">
          <PremiumReveal>
            <p className="mb-4 text-[10px] uppercase tracking-[0.34em] text-white/70">{yacht?.category || "Yacht"}</p>
            <h1 className="max-w-5xl text-5xl font-light leading-[0.98] sm:text-7xl">{yacht?.name}</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-16 lg:px-12 lg:py-24">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[1fr_0.7fr]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Overview</p>
            <h2 className="mt-5 max-w-3xl text-4xl font-light leading-tight sm:text-5xl">{yacht?.tagline || "Content required from client"}</h2>
            {yacht?.description && <p className="mt-8 max-w-2xl text-base leading-8 text-[#555555]">{yacht.description}</p>}
          </PremiumReveal>
          <PremiumReveal delay={0.08} className="border border-[#E5E5E5] p-6 sm:p-8">
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Specifications</p>
            <dl className="mt-6 divide-y divide-[#E5E5E5]">
              {(yacht?.specifications || []).length ? yacht.specifications.map((spec, index) => (
                <div key={`${spec.label}-${index}`} className="grid grid-cols-[1fr_1fr] gap-4 py-4 text-sm">
                  <dt className="text-[#777777]">{spec.label}</dt>
                  <dd className="text-right">{spec.value}</dd>
                </div>
              )) : <p className="py-6 text-sm text-[#777777]">Content required from client</p>}
            </dl>
          </PremiumReveal>
        </div>
      </section>
      {gallery.length > 0 && (
        <section className="bg-[#F4F4F2] px-6 py-16 lg:px-12 lg:py-24">
          <div className="mx-auto max-w-[1440px]">
            <PremiumReveal>
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Gallery</p>
            </PremiumReveal>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
              {gallery.slice(0, 6).map((image, index) => (
                <button key={`${image.url}-${index}`} type="button" onClick={() => setActiveImage(image.url)} className={index === 0 ? "md:col-span-2" : ""}>
                  <img src={image.url} alt={image.alt || image.title || yacht?.name} className={`${index === 0 ? "h-[520px]" : "h-[340px]"} w-full object-cover`} />
                </button>
              ))}
            </div>
          </div>
        </section>
      )}
    </PublicPageChrome>
  );
}
