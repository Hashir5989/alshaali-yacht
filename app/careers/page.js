import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function CareersPage() {
  return (
    <PublicPageChrome>
      <section className="mx-auto max-w-[1440px] px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <PremiumReveal>
          <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Careers</p>
          <h1 className="mt-6 max-w-5xl text-6xl font-light leading-[0.94] sm:text-8xl">Build your career with purpose.</h1>
        </PremiumReveal>
      </section>
      <section className="border-t border-[#E5E5E5] px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <PremiumReveal><p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Join the team</p></PremiumReveal>
          <PremiumReveal>
            <p className="max-w-3xl text-lg leading-9 text-[#555555]">If you are a self-motivated individual seeking new challenges in a dynamic environment, send your CV, current photo and a copy of your ID to <a className="underline" href="mailto:info@alshaalimarine.com">info@alshaalimarine.com</a>.</p>
            <p className="mt-8 text-sm leading-7 text-[#777777]">Come and be part of the Al Shaali Group, comprising members from over 20 nations.</p>
          </PremiumReveal>
        </div>
      </section>
    </PublicPageChrome>
  );
}
