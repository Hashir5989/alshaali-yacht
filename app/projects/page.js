import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function ProjectsPage() {
  return (
    <PublicPageChrome dark>
      <section className="relative min-h-[60vh] px-6 pt-32 pb-16 lg:px-12">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-white/55">Projects</p>
            <h1 className="mt-6 max-w-5xl text-6xl font-light leading-[0.94] sm:text-8xl">The build journey.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="border-t border-white/10 px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="max-w-2xl text-base leading-8 text-white/65">Project information, imagery and delivered vessel records should be supplied from the live Al Shaali Marine website before publication.</p>
            <p className="mt-8 text-[11px] uppercase tracking-[0.24em] text-white/50">Content required from client</p>
          </PremiumReveal>
        </div>
      </section>
    </PublicPageChrome>
  );
}
