import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function AboutPage() {
  return (
    <PublicPageChrome>
      <section className="relative min-h-[58vh] overflow-hidden bg-[#202020] text-white">
        <img
          src="https://alshaalimarine.com/wp-content/uploads/2023/06/IMG_2777.jpeg"
          alt=""
          className="absolute inset-0 h-full w-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#202020] via-[#202020]/80 to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[58vh] max-w-[1440px] items-end px-6 pb-16 lg:px-12 lg:pb-20">
          <PremiumReveal>
            <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.34em] text-white/75">Al Shaali Marine · 1979</p>
            <h1 className="max-w-4xl text-5xl font-light leading-[1.02] tracking-tight sm:text-7xl">Al Shaali Marine History</h1>
          </PremiumReveal>
        </div>
      </section>

      <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 px-6 py-20 lg:grid-cols-[0.85fr_1.15fr] lg:px-12 lg:py-28">
        <PremiumReveal className="lg:sticky lg:top-28 lg:self-start">
          <img
            src="https://alshaalimarine.com/wp-content/uploads/2023/06/chairman-e1685876237604.jpg"
            alt="Abdullah Al Shaali, Founder and Chairman"
            className="h-[560px] w-full object-cover"
          />
          <p className="mt-4 text-[10px] uppercase tracking-[0.24em] text-[#777777]">Abdullah Al Shaali · Founder & Chairman</p>
        </PremiumReveal>
        <PremiumReveal delay={0.08}>
          <p className="mb-6 text-[10px] uppercase tracking-[0.34em] text-[#777777]">Our Beginning</p>
          <h2 className="text-4xl font-light leading-tight tracking-tight sm:text-6xl">Established in 1979</h2>
          <div className="mt-10 border-l border-[#202020] pl-6 text-base leading-8 text-[#555555] sm:pl-10 sm:text-lg">
            <p>Established in 1979, AS Marine inherited the proud boat-building tradition of Arabian seafaring and shipcraft.</p>
            <p className="mt-6">Translated into modern design and technology, this tradition remains the foundation and mission of the AS Marine boat-building process.</p>
            <p className="mt-6">From its factory complex in the United Arab Emirates, AS Marine manufactures luxury flybridge yachts for domestic and worldwide markets.</p>
          </div>
        </PremiumReveal>
      </section>

      <section className="bg-[#F4F4F2] px-6 py-20 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">A Continuing Story</p>
            <h2 className="mt-4 max-w-3xl text-4xl font-light leading-tight sm:text-5xl">From traditional maritime craftsmanship to modern yacht construction.</h2>
          </PremiumReveal>
          <div className="mt-12 grid grid-cols-1 gap-px overflow-hidden bg-[#E5E5E5] md:grid-cols-3">
            {[
              ["1979", "Al Shaali Marine was established."],
              ["UAE", "Operations are based in the United Arab Emirates."],
              ["International standards", "The fleet is built to international standards."],
            ].map(([year, text], index) => (
              <PremiumReveal key={year} delay={index * 0.08} className="bg-white p-8 sm:p-10">
                <p className="text-sm font-medium uppercase tracking-[0.18em]">{year}</p>
                <p className="mt-5 text-sm leading-7 text-[#777777]">{text}</p>
              </PremiumReveal>
            ))}
          </div>
        </div>
      </section>
    </PublicPageChrome>
  );
}
