"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Calendar, Clock, ChevronRight } from "lucide-react";
import { newsArticles } from "@/data/news";
import AnimatedTitle from "./AnimatedTitle";
import InteractiveCard3D from "./InteractiveCard3D";
import { useLanguage } from "@/context/LanguageContext";

export default function JournalHomeSection({ content = null, articles: dbArticles = null }) {
  const { isAr, t } = useLanguage();

  const arabicArticles = [
    {
      id: "as130-launch",
      slug: "as130-tri-deck-flagship-launch-ajman",
      title: "تدشين اليخت الرائد AS 130 Tri-Deck المخصص في حوض عجمان الجاف",
      excerpt: "أعلنت شركة الشعالي مارين عن الإنزال المائي الناجح ليختها الرائد AS 130 ثلاثي الطوابق، إيذاناً ببدء فحص التجارب البحرية في الخليج العربي.",
      category: "تدشين وإطلاق",
      date: "١٥ يناير ٢٠٢٦",
      readTime: "٤ دقائق قراءة",
      image: "/media/news/news-burj-al-arab.jpg",
    },
    {
      id: "ajman-drydock-expansion",
      slug: "ajman-shipyard-expansion-superyacht-refit",
      title: "توسيع ورش الطلاء المكيفة في عجمان لاستيعاب اليخوت الفارهة حتى ٥٥ متراً",
      excerpt: "اكتملت المرحلة الثانية من توسعة الحوض الجاف بعجمان بإضافة ورش طلاء أليكسيل متطورة ومنتظمة الرطوبة ومعدات هيدروليكية عملاقة.",
      category: "أحواض السفن",
      date: "٠٢ ديسمبر ٢٠٢٥",
      readTime: "٦ دقائق قراءة",
      image: "/media/news/news-cruiser-yacht.jpg",
    },
    {
      id: "dibs-2026-preview",
      slug: "dubai-international-boat-show-2026-fleet-reveal",
      title: "الشعالي مارين تكشف عن أسطول عام ٢٠٢٦ في معرض دبي العالمي لليخوت",
      excerpt: "استعراض تصاميم يخوت أسمراتي السوبر يخت، وقوارب جلوري السريعة، وزوارق واريور التكتيكية أمام نخبة الملاك والقباطنة الدوليين.",
      category: "معارض دولية",
      date: "١٨ نوفمبر ٢٠٢٥",
      readTime: "٣ دقائق قراءة",
      image: "/media/news/news-asmaraty-speed.jpg",
    },
  ];

  const tagline = content?.tagline || t("news_tagline");
  const title = content?.title || t("news_title");
  const subtitle = content?.subtitle || t("news_subtitle");
  const viewAllLabel = content?.viewAllLabel || t("news_view_all");
  const viewAllHref = content?.viewAllHref || "/news";
  const readArticleLabel = content?.readArticleLabel || t("news_read_article");
  const maxArticles =
    typeof content?.maxArticles === "number" && content.maxArticles > 0
      ? content.maxArticles
      : 3;

  const fallbackArticles = isAr ? arabicArticles : newsArticles;
  const articles = Array.isArray(dbArticles)
    ? dbArticles.slice(0, maxArticles)
    : fallbackArticles.slice(0, maxArticles);

  return (
    <section id="latest-news" className="py-24 sm:py-32 bg-white border-b border-[#E5E5E5] text-[#202020]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div className="max-w-3xl">
            <AnimatedTitle
              key={isAr ? "ar" : "en"}
              tagline={tagline}
              title={title}
              subtitle={subtitle}
              dark={false}
            />
          </div>

          <Link
            href={viewAllHref}
            className="text-[11px] tracking-[0.24em] uppercase text-[#202020] hover:text-black inline-flex items-center gap-2 transition-colors self-start md:self-end font-semibold group pb-1.5 border-b border-[#202020]"
          >
            <span>{viewAllLabel}</span>
            <ArrowUpRight className={`w-3.5 h-3.5 transition-transform ${isAr ? "rotate-90 group-hover:-translate-x-1" : "group-hover:translate-x-1 group-hover:-translate-y-1"}`} />
          </Link>
        </div>

        {/* 3-Column Editorial News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 xl:gap-10 items-stretch">
          {articles.map((article, idx) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.6, delay: idx * 0.12 }}
              className="h-full"
            >
              <InteractiveCard3D className="h-full rounded-none">
                <article className="bg-[#F4F4F2] border border-[#E5E5E5] hover:border-[#202020] flex flex-col justify-between h-full group transition-all duration-300 shadow-sm hover:shadow-xl">
                <div>
                  {/* News Image with Category Tag */}
                  <Link href={`/news/${article.slug}`} className="relative aspect-[16/10] w-full block overflow-hidden bg-black/5">
                    <Image
                      src={article.image || "/media/news/news-asmaraty-speed.jpg"}
                      alt={article.imageAlt || article.title}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60" />

                    {/* Category Badge */}
                    <span className={`absolute top-4 ${isAr ? "right-4" : "left-4"} text-[9px] tracking-[0.22em] uppercase font-sans px-3 py-1 bg-white text-[#202020] font-medium border border-[#E5E5E5]`}>
                      {article.category}
                    </span>
                  </Link>

                  {/* Content Box */}
                  <div className="p-7">
                    {/* Metadata Row */}
                    <div className="flex items-center gap-3 text-[10.5px] text-[#777777] uppercase tracking-wider mb-3 font-sans">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="w-3 h-3 text-[#202020]" />
                        {article.date}
                      </span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3 h-3" />
                        {article.readTime}
                      </span>
                    </div>

                    {/* Title */}
                    <Link href={`/news/${article.slug}`}>
                      <h3 className="font-sans text-lg sm:text-xl text-[#202020] group-hover:text-black transition-colors font-medium leading-snug mb-3 line-clamp-2">
                        {article.title}
                      </h3>
                    </Link>

                    {/* Excerpt */}
                    <p className="text-xs sm:text-sm text-[#777777] leading-relaxed line-clamp-3 font-light text-justify hyphens-auto">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                {/* Card Footer / CTA */}
                <div className="p-7 pt-0 border-t border-[#E5E5E5] mt-4 flex items-center justify-between">
                  <Link
                    href={`/news/${article.slug}`}
                    className="text-[10.5px] tracking-[0.22em] uppercase text-[#202020] group-hover:text-black inline-flex items-center gap-2 transition-colors font-semibold"
                  >
                    <span>{readArticleLabel}</span>
                    <ArrowUpRight className={`w-3.5 h-3.5 transition-transform ${isAr ? "rotate-90 group-hover:-translate-x-1" : "group-hover:translate-x-1 group-hover:-translate-y-1"}`} />
                  </Link>
                  <ChevronRight className={`w-4 h-4 text-[#CCCCCC] group-hover:text-[#202020] transition-colors ${isAr ? "rotate-180" : ""}`} />
                </div>
              </article>
              </InteractiveCard3D>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
