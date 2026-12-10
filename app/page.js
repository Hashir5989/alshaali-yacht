import HomePageClient from "@/components/HomePageClient";
import { getPublishedHomepageData } from "@/lib/cms/homepage";
import {
  getPublishedHomepageSeo,
  getSiteUrl,
  serializeJsonLd,
  toAbsoluteUrl,
} from "@/lib/cms/seo";

export const revalidate = 60;

export async function generateMetadata() {
  const seo = await getPublishedHomepageSeo();
  const canonical = seo.canonicalUrl || "/";

  return {
    title: seo.metaTitle,
    description: seo.metaDescription,
    keywords: seo.metaKeywords || undefined,
    alternates: { canonical },
    openGraph: {
      type: "website",
      siteName: "Al Shaali Marine",
      url: canonical,
      title: seo.ogTitle,
      description: seo.ogDescription,
      images: seo.ogImageUrl
        ? [{ url: seo.ogImageUrl, alt: seo.ogImageAlt || seo.metaTitle }]
        : undefined,
    },
    robots: {
      index: seo.robotsIndex,
      follow: seo.robotsFollow,
    },
  };
}

export default async function HomePage() {
  const { sections, articles, testimonials, comfortableBoats } =
    await getPublishedHomepageData();
  const siteUrl = getSiteUrl();

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        name: "Al Shaali Marine",
        url: siteUrl,
        logo: toAbsoluteUrl("/assets/al-shaali-logo.png"),
        foundingDate: "1979",
        address: {
          "@type": "PostalAddress",
          addressLocality: "Ajman",
          addressCountry: "AE",
        },
        contactPoint: {
          "@type": "ContactPoint",
          email: "sales@alshaalimarine.com",
          telephone: "+971-6-742-2222",
          contactType: "customer service",
        },
      },
      {
        "@type": "WebSite",
        name: "Al Shaali Marine",
        url: siteUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(structuredData) }}
      />
      <HomePageClient
        sections={sections}
        articles={articles}
        testimonials={testimonials}
        comfortableBoats={comfortableBoats}
      />
    </>
  );
}
