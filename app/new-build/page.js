import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export default function NewBuildPage() {
  return (
    <PublicPageChrome>
      <section className="px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">New Build</p>
            <h1 className="mt-6 max-w-5xl text-6xl font-light leading-[0.94] sm:text-8xl">A vessel,<br />created with purpose.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="bg-[#F4F4F2] px-6 py-16 lg:px-12 lg:py-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="max-w-3xl text-lg leading-9 text-[#555555]">In-house interior design supports owners in detailing and personalising their Al Shaali yacht, with flexibility and creativity as the driving forces.</p>
            <p className="mt-8 text-[11px] uppercase tracking-[0.24em] text-[#777777]">Content required from client</p>
          </PremiumReveal>
        </div>
      </section>
    </PublicPageChrome>
  );
}
