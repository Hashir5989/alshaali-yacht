import { notFound } from "next/navigation";
import CmsPageRenderer from "@/components/cms/CmsPageRenderer";
import { getPublishedCmsPageBySlug } from "@/lib/cms/pages";

export const revalidate = 60;

export async function generateMetadata() {
  const result = await getPublishedCmsPageBySlug("about");
  if (!result) return {};

  const { page } = result;
  const seo = page.seoMetadata;
  return {
    title: seo?.metaTitle || `${page.title} | Al Shaali Marine`,
    description: seo?.metaDescription || `${page.title} — Al Shaali Marine`,
    alternates: { canonical: seo?.canonicalUrl || "/about" },
  };
}

export default async function AboutPage() {
  const result = await getPublishedCmsPageBySlug("about");
  if (!result) notFound();

  const { page, articles, testimonials } = result;
  return (
    <CmsPageRenderer
      sections={page.sections}
      template={page.template}
      articles={articles}
      testimonials={testimonials}
      pageTitle={page.title}
      sectionMode="about-full"
    />
  );
}
