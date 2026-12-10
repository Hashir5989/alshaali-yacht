import { notFound } from "next/navigation";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";
import { yachts } from "@/data/yachts";

export default function ProjectDetailPage({ params }) {
  const yacht = yachts.find((item) => item.slug === params.slug);
  if (!yacht) notFound();
  return (
    <PublicPageChrome dark>
      <section className="relative h-[70vh] overflow-hidden">
        <img src={yacht.heroImage} alt={yacht.name} className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#202020] to-transparent" />
        <div className="relative z-10 mx-auto flex h-full max-w-[1440px] items-end px-6 pb-14 lg:px-12">
          <PremiumReveal><p className="text-[10px] uppercase tracking-[0.34em] text-white/60">Project</p><h1 className="mt-5 text-5xl font-light sm:text-7xl">{yacht.name}</h1></PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-16 lg:px-12 lg:py-24">
        <PremiumReveal><p className="text-base leading-8 text-white/65">{yacht.overview || "Content required from client"}</p></PremiumReveal>
      </section>
    </PublicPageChrome>
  );
}
