import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function RefitPage() {
  return (
    <PublicPageChrome dark>
      <section className="relative min-h-[72vh] overflow-hidden">
        <img src="https://alshaalimarine.com/wp-content/uploads/2023/03/AS-40-W6.jpg" alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#202020] via-[#202020]/20 to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[72vh] max-w-[1440px] items-end px-6 pb-14 lg:px-12 lg:pb-20">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-white/60">Quality Assurance</p>
            <h1 className="mt-5 max-w-4xl text-6xl font-light leading-[0.94] sm:text-8xl">Refinement at every stage.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 py-20 lg:grid-cols-[0.65fr_1.35fr] lg:px-12 lg:py-28">
        <PremiumReveal><p className="text-[10px] uppercase tracking-[0.34em] text-white/55">Al Shaali Marine</p></PremiumReveal>
        <PremiumReveal>
          <h2 className="text-4xl font-light leading-tight sm:text-6xl">Continuous inspection.<br />Complete accountability.</h2>
          <p className="mt-8 max-w-2xl text-base leading-8 text-white/65">Each vessel is subject to continuous inspection at every stage of the build, from initial lay-up and fit-out through final installation of engineering systems.</p>
        </PremiumReveal>
      </section>
    </PublicPageChrome>
  );
}
