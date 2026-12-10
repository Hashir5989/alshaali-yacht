import { notFound } from "next/navigation";
import NewsDetailClient from "@/components/NewsDetailClient";
import { getPublishedJournalArticleBySlug } from "@/lib/cms/journal";
import { serializeJsonLd, toAbsoluteUrl } from "@/lib/cms/seo";

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const article = await getPublishedJournalArticleBySlug(params.slug);
  if (!article) {
    return {};
  }

  const title = article.seoTitle || `${article.title} | Al Shaali Marine`;
  const description = article.seoDescription || article.excerpt;
  const canonical = `/news/${article.slug}`;

  return {
    title,
    description,
    keywords: article.seoKeywords || undefined,
    alternates: { canonical },
    openGraph: {
      type: "article",
      siteName: "Al Shaali Marine",
      url: canonical,
      title,
      description,
      images: article.image
        ? [{ url: article.image, alt: article.imageAlt || article.title }]
        : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }) {
  const article = await getPublishedJournalArticleBySlug(params.slug);

  if (!article) {
    notFound();
  }

  const articleSchema = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.seoDescription || article.excerpt,
    image: [toAbsoluteUrl(article.image || "/media/news/news-asmaraty-speed.jpg")],
    ...(article.publishedAt ? { datePublished: article.publishedAt } : {}),
    author: {
      "@type": "Organization",
      name: "Al Shaali Marine",
    },
    publisher: {
      "@type": "Organization",
      name: "Al Shaali Marine",
      logo: {
        "@type": "ImageObject",
        url: toAbsoluteUrl("/assets/al-shaali-logo.png"),
      },
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": toAbsoluteUrl(`/news/${article.slug}`),
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }}
      />
      <NewsDetailClient article={article} />
    </>
  );
}
