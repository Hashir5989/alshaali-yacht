import { notFound } from "next/navigation";
import HomePageClient from "@/components/HomePageClient";
import { getPublishedCmsPageBySlug } from "@/lib/cms/pages";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const result = await getPublishedCmsPageBySlug(params.slug);
  if (!result) {
    return {};
  }

  const { page } = result;
  const seo = page.seoMetadata;
  const title = seo?.metaTitle || `${page.title} | Al Shaali Marine`;
  const description = seo?.metaDescription || `${page.title} — Al Shaali Marine`;
  const canonical = seo?.canonicalUrl || `/${page.slug}`;

  return {
    title,
    description,
    keywords: seo?.metaKeywords || undefined,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: "Al Shaali Marine",
      url: canonical,
      title: seo?.ogTitle || title,
      description: seo?.ogDescription || description,
      images: seo?.ogImageMedia?.url
        ? [
            {
              url: seo.ogImageMedia.url,
              alt: seo.ogImageMedia.altText || page.title,
            },
          ]
        : undefined,
    },
    robots: seo
      ? { index: seo.robotsIndex, follow: seo.robotsFollow }
      : undefined,
  };
}

export default async function DynamicCmsPage({ params }) {
  const result = await getPublishedCmsPageBySlug(params.slug);
  if (!result) {
    notFound();
  }

  return (
    <HomePageClient
      sections={result.page.sections}
      articles={result.articles}
      testimonials={result.testimonials}
      pageTitle={result.page.title}
    />
  );
}
