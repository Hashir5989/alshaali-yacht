import { notFound } from "next/navigation";
import { getPublishedCmsPageBySlug } from "@/lib/cms/pages";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const result = await getPublishedCmsPageBySlug(params.slug);
  if (!result) return {};
  const { page } = result;
  const seo = page.seoMetadata;
  return {
    title: seo?.metaTitle || `${page.title} | Al Shaali Marine`,
    description: seo?.metaDescription || `${page.title} — Al Shaali Marine`,
    alternates: { canonical: seo?.canonicalUrl || `/${page.slug}` },
  };
}

export default async function DynamicCmsPage({ params }) {
  const result = await getPublishedCmsPageBySlug(params.slug);
  if (!result) notFound();
  const { page } = result;
  return (
    <PublicPageChrome>
      <section className="border-b border-[#E5E5E5] px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Al Shaali Marine</p>
            <h1 className="mt-6 max-w-5xl text-6xl font-light leading-[0.94] sm:text-8xl">{page.title}</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-16 lg:px-12 lg:py-24">
        {page.sections?.length ? page.sections.map((section) => (
          <PremiumReveal key={section.id} className="mb-16 border-b border-[#E5E5E5] pb-16">
            <p className="text-[10px] uppercase tracking-[0.28em] text-[#777777]">{section.sectionType}</p>
            <div className="mt-5 max-w-3xl text-base leading-8 text-[#555555]">
              {typeof section.publishedData?.title === "string" ? <h2 className="text-4xl font-light text-[#202020]">{section.publishedData.title}</h2> : null}
              {typeof section.publishedData?.body === "string" ? <p className="mt-6">{section.publishedData.body}</p> : null}
            </div>
          </PremiumReveal>
        )) : <p className="text-sm text-[#777777]">Content required from client</p>}
      </section>
    </PublicPageChrome>
  );
}
