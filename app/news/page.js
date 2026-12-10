import PublicPageChrome from "@/components/PublicPageChrome";
import PremiumReveal from "@/components/PremiumReveal";
import { getPublishedJournalArticles } from "@/lib/cms/journal";

export const revalidate = 60;
export const metadata = {
  title: "Journal | Al Shaali Marine",
  description: "News and dispatches from Al Shaali Marine.",
  alternates: { canonical: "/news" },
};

export default async function NewsPage() {
  const articles = await getPublishedJournalArticles();
  return (
    <PublicPageChrome>
      <section className="border-b border-[#E5E5E5] px-6 pt-32 pb-16 lg:px-12 lg:pb-24">
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <p className="text-[10px] uppercase tracking-[0.34em] text-[#777777]">Journal & Dispatches</p>
            <h1 className="mt-6 max-w-4xl text-6xl font-light leading-[0.95] sm:text-8xl">Notes from the water.</h1>
          </PremiumReveal>
        </div>
      </section>
      <section className="mx-auto max-w-[1440px] px-6 py-12 lg:px-12 lg:py-16">
        {articles.length ? (
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
            {articles.map((article, index) => (
              <PremiumReveal key={article.id} delay={(index % 2) * 0.08}>
                <article className={index === 0 ? "md:col-span-2" : ""}>
                  <a href={`/news/${article.slug}`} className="group grid grid-cols-1 gap-6 md:grid-cols-[1.25fr_0.75fr]">
                    <div className="overflow-hidden"><img src={article.image} alt={article.title} className="h-[420px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" /></div>
                    <div className="flex flex-col justify-end border-b border-[#E5E5E5] pb-6">
                      <p className="text-[10px] uppercase tracking-[0.28em] text-[#777777]">{article.category} · {article.date}</p>
                      <h2 className="mt-5 text-3xl font-light leading-tight sm:text-4xl">{article.title}</h2>
                      <p className="mt-5 text-sm leading-7 text-[#777777]">{article.excerpt}</p>
                    </div>
                  </a>
                </article>
              </PremiumReveal>
            ))}
          </div>
        ) : <p className="py-20 text-sm text-[#777777]">Content required from client</p>}
      </section>
    </PublicPageChrome>
  );
}
