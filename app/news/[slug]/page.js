import { notFound } from "next/navigation";
import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";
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
      <PublicPageChrome>
        <article>
          <header className="mx-auto max-w-[1440px] px-6 pt-32 pb-10 lg:px-12 lg:pb-16">
            <PremiumReveal>
              <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">{article.category} · {article.date}</p>
              <h1 className="mt-6 max-w-5xl text-5xl font-light leading-[0.98] sm:text-7xl">{article.title}</h1>
            </PremiumReveal>
          </header>
          {article.image && (
            <section className="px-6 lg:px-12">
              <PremiumReveal className="mx-auto max-w-[1440px]">
                <img src={article.image} alt={article.imageAlt || article.title} className="h-[540px] w-full object-cover sm:h-[680px]" />
              </PremiumReveal>
            </section>
          )}
          <section className="mx-auto grid max-w-[1440px] grid-cols-1 gap-10 px-6 py-16 lg:grid-cols-[0.3fr_0.7fr] lg:px-12 lg:py-24">
            <PremiumReveal>
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#777777]">{article.readTime}</p>
            </PremiumReveal>
            <PremiumReveal>
              <p className="text-xl leading-9 text-[#333333]">{article.excerpt}</p>
              {article.content && <div className="mt-8 whitespace-pre-line text-base leading-8 text-[#555555]">{article.content}</div>}
            </PremiumReveal>
          </section>
        </article>
      </PublicPageChrome>
    </>
  );
}
