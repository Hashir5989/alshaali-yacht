"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import PremiumReveal from "@/components/PremiumReveal";

function SectionImage({ src, alt, className = "", loading = "lazy" }) {
  const reduceMotion = useReducedMotion();
  if (!src) return null;

  return (
    <motion.img
      src={src}
      alt={alt || ""}
      loading={loading}
      className={`h-full w-full object-cover ${className}`}
      whileHover={reduceMotion ? undefined : { scale: 1.035 }}
      transition={{ duration: 1.1, ease: [0.2, 0.7, 0.2, 1] }}
    />
  );
}

function EditorialCopy({
  data,
  dark = false,
  headingLevel = "h2",
  showPlaceholder = true,
}) {
  const Heading = headingLevel;
  const paragraphs = (data.body || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <div className={dark ? "text-white" : "text-[#202020]"}>
      {data.eyebrow ? (
        <p
          className={`text-[10px] uppercase tracking-[0.32em] ${
            dark ? "text-[#D2B887]" : "text-[#8D7351]"
          }`}
        >
          {data.eyebrow}
        </p>
      ) : null}
      <Heading className="mt-5 max-w-4xl font-serif text-4xl font-light leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
        {data.title}
      </Heading>
      {paragraphs.map((paragraph, index) => (
        <p
          key={`${index}-${paragraph.slice(0, 20)}`}
          className={`mt-6 max-w-2xl text-base leading-7 sm:text-lg sm:leading-8 ${
            dark ? "text-white/75" : "text-[#555555]"
          }`}
        >
          {paragraph}
        </p>
      ))}
      {showPlaceholder && data.clientPlaceholder ? (
        <p
          className={`mt-7 inline-flex border px-3 py-2 text-base leading-7 ${
            dark
              ? "border-white/30 text-white/65"
              : "border-[#D5D5D5] text-[#777777]"
          }`}
        >
          {data.clientPlaceholder}
        </p>
      ) : null}
      {data.cta || data.secondaryCta ? (
        <div className="mt-8 flex flex-wrap gap-3">
          {[data.cta, data.secondaryCta].filter(Boolean).map((cta, index) => {
            const className =
              index === 0
                ? `inline-flex items-center gap-3 border px-6 py-3.5 text-xs uppercase tracking-[0.18em] transition-colors sm:text-sm ${
                    dark
                      ? "border-[#D2B887] text-white hover:bg-[#D2B887] hover:text-[#202020]"
                      : "border-[#202020] bg-[#202020] text-white hover:bg-black"
                  }`
                : `inline-flex items-center gap-3 border px-6 py-3.5 text-xs uppercase tracking-[0.18em] transition-colors sm:text-sm ${
                    dark
                      ? "border-white/40 text-white hover:border-[#D2B887]"
                      : "border-[#202020]/40 text-[#202020] hover:border-[#202020]"
                  }`;
            const label = (
              <>
                {cta.label}
                <span aria-hidden="true">→</span>
              </>
            );

            return cta.href.startsWith("/") || cta.href.startsWith("#") ? (
              <Link key={`${cta.href}-${cta.label}`} href={cta.href} className={className}>
                {label}
              </Link>
            ) : (
              <a
                key={`${cta.href}-${cta.label}`}
                href={cta.href}
                className={className}
              >
                {label}
              </a>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function ParallaxBackdrop({
  src,
  alt,
  className = "",
  loading = "lazy",
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { y }}
      className={`absolute inset-x-0 -inset-y-[8%] ${className}`}
      aria-hidden="true"
    >
      <SectionImage src={src} alt={alt} loading={loading} />
    </motion.div>
  );
}

function AboutHeritageTimeline({ items = [], clientPlaceholder = "" }) {
  const timelineRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const selectedItem = items[Math.min(selectedIndex, items.length - 1)];
  const hasPlaceholder = Boolean(clientPlaceholder);
  const trackItemCount = items.length + Number(hasPlaceholder);

  useEffect(() => {
    if (reduceMotion || !timelineRef.current || items.length === 0) return;

    let cancelled = false;
    let context;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (cancelled || !timelineRef.current) return;
        const gsap = gsapModule.gsap || gsapModule.default;
        const ScrollTrigger =
          scrollTriggerModule.ScrollTrigger || scrollTriggerModule.default;
        gsap.registerPlugin(ScrollTrigger);
        const timeline = timelineRef.current;
        context = gsap.context(() => {
          gsap.fromTo(
            "[data-timeline-progress]",
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: "none",
              scrollTrigger: {
                trigger: timeline,
                start: "top 75%",
                end: "bottom 65%",
                scrub: true,
              },
            }
          );
        }, timeline);
      })
      .catch((error) => {
        if (!cancelled) {
          console.error("Could not initialize the About heritage timeline.", error);
        }
      });

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [items.length, reduceMotion]);

  if (!items.length) return null;

  return (
    <div ref={timelineRef} className="relative mt-14">
      <div className="overflow-x-auto pb-2">
        <div
          className="relative grid min-w-full w-max grid-flow-col auto-cols-[minmax(14rem,1fr)]"
          style={{
            gridTemplateColumns: `repeat(${trackItemCount}, minmax(14rem, 1fr))`,
          }}
          role="group"
          aria-label="Heritage timeline milestones"
        >
          <span
            className="absolute left-3 right-3 top-[5px] h-px bg-[#D8CCB8]"
            aria-hidden="true"
          >
            <span
              data-timeline-progress
              className={`block h-px origin-left bg-[#A88B5C] ${
                reduceMotion ? "" : "scale-x-0"
              }`}
            />
          </span>
          {items.map((item, index) => (
            <motion.button
              key={`${item.label}-${index}`}
              type="button"
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{
                duration: reduceMotion ? 0 : 0.55,
                delay: reduceMotion ? 0 : Math.min(index * 0.08, 0.4),
                ease: [0.16, 1, 0.3, 1],
              }}
              onClick={() => setSelectedIndex(index)}
              aria-pressed={selectedIndex === index}
              className="relative z-10 min-h-32 px-3 pt-0 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88B5C]"
            >
              <span
                className={`block h-2.5 w-2.5 rounded-full border border-[#A88B5C] ${
                  selectedIndex === index ? "bg-[#A88B5C]" : "bg-[#F4F1EA]"
                }`}
                aria-hidden="true"
              />
              <span className="mt-5 block font-mono text-xs tracking-[0.18em] text-[#8D7351]">
                {item.year || "—"}
              </span>
              <span className="mt-2 block max-w-xs font-serif text-xl leading-snug text-[#202020] sm:text-2xl">
                {item.label}
              </span>
            </motion.button>
          ))}
          {hasPlaceholder ? (
            <div className="relative z-10 min-h-32 px-3 pt-0">
              <span
                className="block h-2.5 w-2.5 rounded-full border border-[#A88B5C] bg-[#F4F1EA]"
                aria-hidden="true"
              />
              <p className="mt-5 max-w-sm text-base leading-7 text-[#777777]">
                {clientPlaceholder}
              </p>
            </div>
          ) : null}
        </div>
      </div>
      <AnimatePresence mode="wait">
        {selectedItem?.description ? (
          <motion.p
            key={`${selectedItem.year}-${selectedItem.label}`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: reduceMotion ? 0 : 0.35 }}
            aria-live="polite"
            className="mt-8 max-w-2xl border-t border-[#D8CCB8] pt-6 text-base leading-7 text-[#555555] sm:text-lg sm:leading-8"
          >
            {selectedItem.description}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

function AboutEditorialItems({ items = [], variant = "regions" }) {
  if (!items.length) return null;

  if (variant === "values") {
    return (
      <ul className="mt-12 border-t border-[#E5E5E5]">
        {items.map((item, index) => (
          <li
            key={`${item.label}-${index}`}
            className="grid grid-cols-[48px_1fr] items-start gap-4 border-b border-[#E5E5E5] py-5 sm:grid-cols-[72px_1fr] sm:py-7"
          >
            <span className="pt-1 font-mono text-[10px] tracking-widest text-[#777777]">
              0{index + 1}
            </span>
            <div>
              <h3 className="font-serif text-2xl font-light tracking-tight sm:text-4xl">
                {item.label}
              </h3>
              {item.description ? (
                <p className="mt-2 max-w-xl text-base leading-7 text-[#777777]">
                  {item.description}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    );
  }

  if (variant === "credentials") {
    return (
      <div className="mt-12 grid grid-cols-1 border-y border-[#D5D5D5] sm:grid-cols-2 sm:divide-x sm:divide-[#D5D5D5]">
        {items.map((item, index) => (
          <div
            key={`${item.label}-${index}`}
            className="py-7 sm:px-8 sm:first:pl-0 sm:last:pr-0"
          >
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#777777]">
              0{index + 1}
            </p>
            <h3 className="mt-4 font-serif text-2xl font-light text-[#202020] sm:text-3xl">
              {item.label}
            </h3>
            {item.description ? (
              <p className="mt-3 text-base leading-7 text-[#555555]">
                {item.description}
              </p>
            ) : null}
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="mt-12 grid grid-cols-1 gap-0 border-y border-[#A88B5C]/50 md:grid-cols-3">
      {items.map((item, index) => (
        <div
          key={`${item.label}-${index}`}
          className="border-b border-[#A88B5C]/30 py-7 md:border-b-0 md:border-r md:px-7 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
        >
          <p className="font-mono text-[10px] tracking-[0.24em] text-[#D2B887]">
            0{index + 1}
          </p>
          <h3 className="mt-3 font-serif text-2xl font-light text-white sm:text-3xl">
            {item.label}
          </h3>
          {item.description ? (
            <p className="mt-3 text-base leading-7 text-white/75">
              {item.description}
            </p>
          ) : null}
          {item.imageUrl ? (
            <div className="mt-5 aspect-[16/10] overflow-hidden">
              <SectionImage src={item.imageUrl} alt={item.imageAlt} />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export default function AboutEditorialSection({
  content = {},
  sectionKey = "",
}) {
  const data = content || {};
  const sectionId = sectionKey || undefined;

  if (data.layout === "HERO") {
    return (
      <section
        id={sectionId}
        className="relative flex min-h-[78svh] items-end overflow-hidden bg-[#202020] text-white sm:min-h-[88svh]"
      >
        <ParallaxBackdrop
          src={data.imageUrl}
          alt={data.imageAlt}
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#202020]/90 via-[#202020]/55 to-[#202020]/10" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-16 pt-36 lg:px-12 lg:pb-24">
          <PremiumReveal>
            <EditorialCopy data={data} dark headingLevel="h1" />
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "TIMELINE") {
    return (
      <section
        id={sectionId}
        className="bg-[#F4F1EA] px-6 py-16 sm:py-24 lg:px-12 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <EditorialCopy data={data} showPlaceholder={false} />
          </PremiumReveal>
          <AboutHeritageTimeline
            items={data.items}
            clientPlaceholder={data.clientPlaceholder}
          />
        </div>
      </section>
    );
  }

  if (data.layout === "FOUNDER") {
    return (
      <section
        id={sectionId}
        className="border-b border-[#E5E5E5] bg-white px-6 py-16 sm:py-24 lg:px-12 lg:py-32"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <PremiumReveal className="lg:col-span-5">
            <div className="border border-[#A88B5C]/50 p-2">
              <div className="aspect-[4/5] overflow-hidden bg-[#F4F4F2]">
                <SectionImage src={data.imageUrl} alt={data.imageAlt} />
              </div>
            </div>
          </PremiumReveal>
          <PremiumReveal className="lg:col-span-7" delay={0.08}>
            <EditorialCopy data={data} />
            {data.pullQuote ? (
              <blockquote className="mt-9 border-l border-[#A88B5C] pl-5 sm:mt-12 sm:pl-8">
                {data.pullQuoteLabel ? (
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#8D7351]">
                    {data.pullQuoteLabel}
                  </p>
                ) : null}
                <p className="mt-3 max-w-2xl font-serif text-2xl leading-snug text-[#202020] sm:text-3xl">
                  {data.pullQuote}
                </p>
              </blockquote>
            ) : null}
            <div className="mt-10 border-t border-[#E5E5E5] pt-5">
              <p className="font-serif text-xl italic text-[#8D7351]">
                {data.title}
              </p>
            </div>
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "CREDENTIALS") {
    return (
      <section
        id={sectionId}
        className="bg-[#F4F1EA] px-6 py-16 sm:py-24 lg:px-12 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <EditorialCopy data={data} />
          </PremiumReveal>
          <PremiumReveal delay={0.08}>
            <AboutEditorialItems items={data.items} variant="credentials" />
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "IMAGE_BLEED") {
    return (
      <section
        id={sectionId}
        className="relative min-h-[68svh] overflow-hidden bg-[#202020] text-white"
      >
        <ParallaxBackdrop src={data.imageUrl} alt={data.imageAlt} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#151C22]/95 via-[#151C22]/50 to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[68svh] max-w-[1440px] items-end px-6 py-14 sm:py-20 lg:px-12 lg:py-24">
          <PremiumReveal>
            <EditorialCopy data={data} dark />
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "REGIONS") {
    return (
      <section
        id={sectionId}
        className="bg-[#151C22] px-6 py-16 text-white sm:py-24 lg:px-12 lg:py-32"
      >
        <div className="mx-auto max-w-[1440px]">
          <PremiumReveal>
            <EditorialCopy data={data} dark />
          </PremiumReveal>
          <PremiumReveal delay={0.08}>
            <AboutEditorialItems items={data.items} variant="regions" />
          </PremiumReveal>
          <PremiumReveal delay={0.14}>
            <figure className="relative mt-12 h-56 overflow-hidden border-y border-[#A88B5C]/40 sm:h-72 lg:mt-16 lg:h-80">
              <svg
                viewBox="0 0 1200 320"
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full"
                aria-hidden="true"
              >
                <path
                  d="M0 245 C210 215 295 98 470 110 C615 120 630 238 790 225 C940 212 1005 82 1200 48"
                  fill="none"
                  stroke="#A88B5C"
                  strokeOpacity=".38"
                  strokeWidth="1"
                />
                <path
                  d="M0 98 C185 135 258 242 435 236 C585 230 690 80 850 88 C1010 96 1070 190 1200 206"
                  fill="none"
                  stroke="#D2B887"
                  strokeOpacity=".25"
                  strokeWidth="1"
                />
                <path
                  d="M0 170 C200 170 310 170 600 170 C890 170 1000 170 1200 170"
                  fill="none"
                  stroke="#A88B5C"
                  strokeOpacity=".18"
                  strokeWidth="1"
                  strokeDasharray="3 9"
                />
                <circle cx="600" cy="170" r="13" fill="#A88B5C" fillOpacity=".15" />
                <circle cx="600" cy="170" r="4" fill="#D2B887" />
              </svg>
              {data.mapOriginLabel ? (
                <figcaption className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 border border-[#D2B887]/60 bg-[#151C22]/90 px-4 py-2 text-[10px] uppercase tracking-[0.2em] text-[#F2E6D0] sm:px-6 sm:py-3 sm:text-xs">
                  {data.mapOriginLabel}
                </figcaption>
              ) : null}
            </figure>
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "VALUES") {
    return (
      <section
        id={sectionId}
        className="bg-[#F4F1EA] px-6 py-16 sm:py-24 lg:px-12 lg:py-32"
      >
        <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-16">
          <PremiumReveal className="lg:col-span-5">
            <EditorialCopy data={data} />
          </PremiumReveal>
          <PremiumReveal className="lg:col-span-7" delay={0.08}>
            <AboutEditorialItems items={data.items} variant="values" />
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "CLOSING") {
    return (
      <section
        id={sectionId}
        className="relative flex min-h-[65svh] items-center overflow-hidden bg-[#202020] text-white"
      >
        <ParallaxBackdrop
          src={data.imageUrl}
          alt={data.imageAlt}
          className="opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#151C22]/90 via-[#151C22]/60 to-[#151C22]/30" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 py-20 lg:px-12 lg:py-28">
          <PremiumReveal>
            <EditorialCopy data={data} dark />
          </PremiumReveal>
        </div>
      </section>
    );
  }

  const imageFirst = data.layout === "SPLIT_LEFT";

  return (
    <section
      id={sectionId}
      className="border-b border-[#E5E5E5] bg-white px-6 py-16 sm:py-24 lg:px-12 lg:py-32"
    >
      <div
        className={`mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16 ${
          imageFirst ? "" : "lg:[&>div:first-child]:order-2"
        }`}
      >
        <PremiumReveal className="lg:col-span-6">
          {data.imageUrl ? (
            <div className="aspect-[16/11] overflow-hidden bg-[#F4F4F2]">
              <SectionImage src={data.imageUrl} alt={data.imageAlt} />
            </div>
          ) : (
            <div className="aspect-[16/11] bg-[#F4F4F2]" aria-hidden="true" />
          )}
        </PremiumReveal>
        <PremiumReveal className="lg:col-span-6" delay={0.08}>
          <EditorialCopy data={data} />
        </PremiumReveal>
      </div>
    </section>
  );
}
