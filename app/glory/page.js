import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function GloryPage() {
  return (
    <PublicPageChrome dark>
      <section className="border-b border-white/10 px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.36em] text-white/60">Glory Series</p>
            <h1 className="mt-6 max-w-4xl text-6xl font-light leading-[0.92] tracking-tight sm:text-8xl">The Sea Is Calling.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-10 lg:px-12 lg:py-16">
        <PremiumReveal>
          <img src="https://alshaalimarine.com/wp-content/uploads/2026/11/Veiled-Yacht-at-Sunset-Marina.png" alt="Glory series yacht" className="h-[520px] w-full object-cover sm:h-[680px]" />
        </PremiumReveal>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-16 lg:px-12 lg:py-24">
        <PremiumReveal className="grid grid-cols-1 gap-10 md:grid-cols-[1fr_1.5fr]">
          <p className="text-[10px] uppercase tracking-[0.34em] text-white/55">Performance & Comfort</p>
          <div>
            <h2 className="text-4xl font-light leading-tight sm:text-6xl">A new wave of adventure.</h2>
            <p className="mt-8 max-w-2xl text-base leading-8 text-white/65">Introducing GLORY by Al Shaali Marine, bringing together elegant design, spacious outdoor living and exhilarating performance.</p>
          </div>
        </PremiumReveal>
      </section>
    </PublicPageChrome>
  );
}
