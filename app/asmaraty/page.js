import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function AsmaratyPage() {
  return (
    <PublicPageChrome dark>
      <section className="relative min-h-[82vh] overflow-hidden">
        <img src="https://alshaalimarine.com/wp-content/uploads/2026/11/Veiled-Yacht-at-Sunset-Marina.png" alt="Asmaraty yacht at sunset" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/20 to-[#202020]" />
        <div className="relative z-10 mx-auto flex min-h-[82vh] max-w-[1440px] items-end px-6 pb-14 lg:px-12 lg:pb-20">
          <PremiumReveal>
            <p className="mb-5 text-[10px] uppercase tracking-[0.36em] text-white/70">Asmaraty Series</p>
            <h1 className="max-w-3xl text-5xl font-light leading-[0.98] sm:text-7xl">A New Wave of Luxury</h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-white/80">A new era of luxury cruising is on the horizon.</p>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-20 lg:px-12 lg:py-28">
        <PremiumReveal className="grid grid-cols-1 gap-10 lg:grid-cols-[1fr_0.75fr]">
          <h2 className="text-4xl font-light leading-tight sm:text-6xl">Timeless elegance.<br />Extraordinary comfort.</h2>
          <p className="max-w-lg text-base leading-8 text-white/70">Introducing ASMARATY by Al Shaali Marine — where thoughtful space planning, refined interiors and exceptional craftsmanship meet the horizon.</p>
        </PremiumReveal>
        <div className="mt-16 overflow-hidden border border-white/10">
          <img src="https://alshaalimarine.com/wp-content/uploads/2026/11/Golden-Sunset-Over-the-Ocean.png" alt="" className="h-[480px] w-full object-cover sm:h-[620px]" />
        </div>
      </section>
    </PublicPageChrome>
  );
}
