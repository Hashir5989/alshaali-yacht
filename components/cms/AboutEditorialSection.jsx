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

function SectionImage({ src, alt, className = "", loading = "lazy", focalPoint = "" }) {
  const reduceMotion = useReducedMotion();
  if (!src) return null;

  return (
    <motion.img
      src={src}
      alt={alt || ""}
      loading={loading}
      className={`h-full w-full object-cover ${className}`}
      style={focalPoint ? { objectPosition: focalPoint } : undefined}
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
      {data.demoStatus ? (
        <p
          className={`mb-5 inline-flex border px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] ${
            dark
              ? "border-white/30 text-white/70"
              : "border-[#D5D5D5] bg-white/80 text-[#777777]"
          }`}
        >
          {data.demoStatus}
          {data.approvalStatus ? ` · ${data.approvalStatus.replace("_", " ")}` : ""}
        </p>
      ) : null}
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
  focalPoint = "",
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
      <SectionImage
        src={src}
        alt={alt}
        loading={loading}
        focalPoint={focalPoint}
      />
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
  presentation = "default",
}) {
  const data = content || {};
  const sectionId = sectionKey || undefined;
  const reduceMotion = useReducedMotion();

  if (presentation === "brand-editorial") {
    if (data.layout === "HERO") {
      return (
        <section
          id={sectionId}
          className="relative flex min-h-[66svh] items-center overflow-hidden bg-[#102B38] text-white sm:min-h-[72svh] lg:min-h-[min(78svh,820px)]"
        >
          <ParallaxBackdrop
            src={data.imageUrl}
            alt={data.imageAlt}
            loading="eager"
            focalPoint={data.focalPoint}
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(16,43,56,0.82)_0%,rgba(16,43,56,0.58)_42%,rgba(16,43,56,0.08)_100%)]" />
          <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(16,43,56,0.3)_0%,transparent_45%)]" />
          <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-16 pt-28 sm:px-10 sm:pb-20 sm:pt-32 lg:px-14">
            <PremiumReveal>
              <nav
                aria-label="Breadcrumb"
                className="mb-12 text-[10px] uppercase tracking-[0.2em] text-white/65 sm:mb-16"
              >
                <Link href="/" className="transition-colors hover:text-white">
                  Home
                </Link>
                <span className="mx-3" aria-hidden="true">/</span>
                <span aria-current="page" className="text-white">About us</span>
              </nav>
              {data.eyebrow ? (
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#D2B887] sm:text-xs">
                  {data.eyebrow}
                </p>
              ) : null}
              <h1 className="mt-5 max-w-3xl font-serif text-5xl font-light leading-[0.98] tracking-[-0.035em] sm:text-6xl lg:text-7xl xl:text-[5.5rem]">
                {data.title}
              </h1>
              {data.body ? (
                <p className="mt-7 max-w-xl text-sm leading-7 text-white/80 sm:text-base sm:leading-8">
                  {data.body}
                </p>
              ) : null}
              {data.cta ? (
                <Link
                  href={data.cta.href}
                  className="mt-9 inline-flex w-fit items-center gap-4 border-b border-white/55 pb-2 text-[10px] uppercase tracking-[0.2em] transition-colors hover:border-white sm:text-xs"
                >
                  {data.cta.label}
                  <span aria-hidden="true">↓</span>
                </Link>
              ) : null}
            </PremiumReveal>
          </div>
        </section>
      );
    }

    if (data.layout === "INTRO") {
      const paragraphs = (data.body || "")
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-28"
        >
          <div className="mx-auto max-w-[1440px]">
            <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
              <PremiumReveal>
                {data.eyebrow ? (
                  <p className="text-[10px] uppercase tracking-[0.24em] text-[#747D7F] sm:text-xs">
                    {data.eyebrow}
                  </p>
                ) : null}
                <h2 className="mt-5 max-w-xl font-serif text-4xl font-light leading-[1.05] tracking-[-0.025em] text-[#17323D] sm:text-5xl lg:text-6xl">
                  {data.title}
                </h2>
              </PremiumReveal>
              <PremiumReveal delay={0.08} className="lg:pt-9">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={`${index}-${paragraph.slice(0, 20)}`}
                    className="max-w-2xl text-sm leading-7 text-[#596368] sm:text-base sm:leading-8"
                  >
                    {paragraph}
                  </p>
                ))}
              </PremiumReveal>
            </div>
            {data.items?.length ? (
              <div className="mt-12 grid border-y border-[#D8DDDA] sm:mt-16 sm:grid-cols-3 sm:divide-x sm:divide-[#D8DDDA]">
                {data.items.map((item, index) => (
                  <PremiumReveal
                    key={`${item.label}-${index}`}
                    delay={Math.min(index * 0.06, 0.12)}
                    className="border-b border-[#D8DDDA] py-6 sm:border-b-0 sm:px-7 sm:py-8 sm:first:pl-0 sm:last:pr-0"
                  >
                    <p className="font-serif text-2xl font-light leading-tight text-[#17323D] sm:text-3xl">
                      {item.label}
                    </p>
                    {item.description ? (
                      <p className="mt-2 text-[9px] uppercase tracking-[0.18em] text-[#747D7F] sm:text-[10px]">
                        {item.description}
                      </p>
                    ) : null}
                  </PremiumReveal>
                ))}
              </div>
            ) : null}
          </div>
        </section>
      );
    }

    if (data.layout === "FOUNDER") {
      const paragraphs = (data.body || "")
        .split(/\n{2,}/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-28"
        >
          <div className="mx-auto grid max-w-[1320px] items-center gap-10 md:grid-cols-[0.8fr_1.2fr] md:gap-14 lg:gap-20">
            <PremiumReveal>
              <figure className="mx-auto max-w-[430px] md:mx-0">
                <div className="aspect-[4/5] overflow-hidden bg-[#DED9CD]">
                  <SectionImage
                    src={data.imageUrl}
                    alt={data.imageAlt}
                    focalPoint={data.focalPoint}
                  />
                </div>
                {data.founderName || data.founderRole ? (
                  <figcaption className="mt-4 border-t border-[#C9C4B9] pt-3">
                    {data.founderName ? (
                      <p className="font-serif text-lg text-[#17323D]">
                        {data.founderName}
                      </p>
                    ) : null}
                    {data.founderRole ? (
                      <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-[#687174]">
                        {data.founderRole}
                      </p>
                    ) : null}
                  </figcaption>
                ) : null}
              </figure>
            </PremiumReveal>
            <PremiumReveal delay={0.08}>
              {data.eyebrow ? (
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#747D7F] sm:text-xs">
                  {data.eyebrow}
                </p>
              ) : null}
              <h2 className="mt-5 max-w-2xl font-serif text-4xl font-light leading-[1.04] tracking-[-0.025em] text-[#17323D] sm:text-5xl lg:text-6xl">
                {data.title}
              </h2>
              <div className="mt-6 max-w-2xl space-y-4">
                {paragraphs.map((paragraph, index) => (
                  <p
                    key={`${index}-${paragraph.slice(0, 20)}`}
                    className="text-sm leading-7 text-[#596368] sm:text-base sm:leading-8"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            </PremiumReveal>
          </div>
        </section>
      );
    }

    if (data.layout === "SHIPYARD") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-28"
        >
          <div className="mx-auto max-w-[1440px]">
            <PremiumReveal className="mb-10 max-w-3xl sm:mb-14">
              {data.eyebrow ? (
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#747D7F] sm:text-xs">
                  {data.eyebrow}
                </p>
              ) : null}
              <h2 className="mt-5 font-serif text-4xl font-light leading-[1.05] tracking-[-0.025em] text-[#17323D] sm:text-5xl lg:text-6xl">
                {data.title}
              </h2>
            </PremiumReveal>
            <div className="grid items-start gap-8 lg:grid-cols-[1.08fr_0.92fr] lg:gap-14">
              <PremiumReveal>
                <figure>
                  <div className="aspect-[4/3] overflow-hidden bg-[#D7E0E0]">
                    <SectionImage
                      src={data.imageUrl}
                      alt={data.imageAlt}
                      focalPoint={data.focalPoint}
                    />
                  </div>
                  {data.imageAlt ? (
                    <figcaption className="mt-3 text-[9px] uppercase tracking-[0.16em] text-[#687174]">
                      {data.imageAlt}
                    </figcaption>
                  ) : null}
                </figure>
              </PremiumReveal>
              <div>
                {(data.items || []).map((item, index) => (
                  <PremiumReveal key={`${item.label}-${index}`} delay={Math.min(index * 0.06, 0.12)}>
                    <article className="grid grid-cols-[36px_1fr] gap-4 border-b border-[#C8D2D2] py-5 first:pt-0 sm:grid-cols-[48px_1fr] sm:gap-5 sm:py-6">
                      <p className="pt-1 font-mono text-[10px] tracking-[0.16em] text-[#7D898B]">
                        0{index + 1}
                      </p>
                      <div>
                        <h3 className="font-serif text-2xl font-light leading-tight text-[#17323D] sm:text-3xl">
                          {item.label}
                        </h3>
                        {item.description ? (
                          <p className="mt-2 text-sm leading-6 text-[#596368]">
                            {item.description}
                          </p>
                        ) : null}
                      </div>
                    </article>
                  </PremiumReveal>
                ))}
                {data.cta ? (
                  <Link
                    href={data.cta.href}
                    className="mt-7 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#17323D] transition-colors hover:text-[#56717B] sm:text-xs"
                  >
                    {data.cta.label}
                    <span aria-hidden="true">→</span>
                  </Link>
                ) : null}
              </div>
            </div>
          </div>
        </section>
      );
    }

    if (data.layout === "MAP") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-10 sm:py-20 lg:px-14 lg:py-28"
        >
          <div className="mx-auto grid max-w-[1440px] items-center gap-10 lg:grid-cols-[0.72fr_1.28fr] lg:gap-16">
            <PremiumReveal>
              {data.eyebrow ? (
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#747D7F] sm:text-xs">
                  {data.eyebrow}
                </p>
              ) : null}
              <h2 className="mt-5 max-w-lg font-serif text-4xl font-light leading-[1.05] tracking-[-0.025em] text-[#17323D] sm:text-5xl lg:text-6xl">
                {data.title}
              </h2>
              {data.body ? (
                <p className="mt-5 max-w-md text-sm leading-7 text-[#596368] sm:text-base sm:leading-8">
                  {data.body}
                </p>
              ) : null}
              {data.mapOriginLabel ? (
                <p className="mt-7 inline-flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#17323D] sm:text-xs">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5 shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    aria-hidden="true"
                  >
                    <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
                    <circle cx="12" cy="10" r="2.25" />
                  </svg>
                  {data.mapOriginLabel}
                </p>
              ) : null}
              {data.cta ? (
                <a
                  href={data.cta.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-8 inline-flex items-center gap-3 border-b border-[#17323D]/35 pb-2 text-[10px] uppercase tracking-[0.18em] text-[#17323D] transition-colors hover:border-[#17323D] sm:text-xs"
                >
                  {data.cta.label}
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </PremiumReveal>
            <PremiumReveal delay={0.08}>
              {data.mapEmbedUrl ? (
                <div className="overflow-hidden border border-[#D8DDDA] bg-white shadow-[0_18px_50px_rgba(16,43,56,0.08)]">
                  <iframe
                    src={data.mapEmbedUrl}
                    title={`Map showing ${data.mapOriginLabel || data.title}`}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="h-[340px] w-full border-0 sm:h-[420px] lg:h-[500px]"
                  />
                </div>
              ) : (
                <div className="flex min-h-[340px] items-center justify-center border border-[#D8DDDA] bg-white px-6 text-center sm:min-h-[420px] lg:min-h-[500px]">
                  <p className="max-w-sm text-sm leading-7 text-[#596368]">
                    Add a Google Maps embed URL in Admin to show this location.
                  </p>
                </div>
              )}
            </PremiumReveal>
          </div>
        </section>
      );
    }

    if (data.layout === "CONTACT") {
      return (
        <section
          id={sectionId}
          className="grid min-h-[420px] grid-cols-1 overflow-hidden bg-white text-[#17323D] md:grid-cols-2"
        >
          <div className="flex flex-col justify-center px-6 py-14 sm:px-10 sm:py-16 lg:px-14 lg:py-20">
            <PremiumReveal>
              {data.eyebrow ? (
                <p className="text-[10px] uppercase tracking-[0.24em] text-[#547D86] sm:text-xs">
                  {data.eyebrow}
                </p>
              ) : null}
              <h2 className="mt-5 max-w-xl font-serif text-4xl font-light leading-[1.05] tracking-[-0.025em] sm:text-5xl lg:text-6xl">
                {data.title}
              </h2>
              {data.body ? (
                <p className="mt-5 max-w-lg text-sm leading-7 text-[#596368] sm:text-base sm:leading-8">
                  {data.body}
                </p>
              ) : null}
              {data.cta ? (
                <Link
                  href={data.cta.href}
                  className="mt-8 inline-flex w-fit items-center gap-4 border-b border-[#17323D]/35 pb-2 text-[10px] uppercase tracking-[0.2em] transition-colors hover:border-[#17323D] sm:text-xs"
                >
                  {data.cta.label}
                  <span aria-hidden="true">→</span>
                </Link>
              ) : null}
            </PremiumReveal>
          </div>
          <div className="relative min-h-[280px] overflow-hidden bg-[#F0F2F1] md:min-h-full">
            <SectionImage
              src={data.imageUrl}
              alt={data.imageAlt}
              focalPoint={data.focalPoint}
              className="absolute inset-0"
            />
          </div>
        </section>
      );
    }

    if (data.layout === "HERO") {
      return (
        <section
          id={sectionId}
          className="relative flex min-h-[56svh] items-center justify-center overflow-hidden bg-[#202020] text-white sm:min-h-[60svh]"
        >
          <ParallaxBackdrop
            src={data.imageUrl}
            alt={data.imageAlt}
            loading="eager"
            focalPoint={data.focalPoint}
          />
          <div className="absolute inset-0 bg-[#111820]/45" />
          <PremiumReveal className="relative z-10 mx-auto w-full max-w-[1440px] px-6 text-center sm:px-8 lg:px-12">
            <h1 className="font-sans text-[clamp(2rem,4vw,3.75rem)] font-medium uppercase leading-tight tracking-[0.12em] text-white">
              {(data.title || "About Al Shaali").toUpperCase()}
            </h1>
          </PremiumReveal>
        </section>
      );
    }

    if (data.layout === "HISTORY") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <PremiumReveal className="mx-auto max-w-[760px] text-center">
            {data.eyebrow ? (
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#777777]">
                {data.eyebrow}
              </p>
            ) : null}
            <h2 className="mt-4 font-sans text-xl font-medium uppercase leading-tight tracking-[0.12em] text-[#202020] sm:text-2xl">
              {data.title}
            </h2>
            {data.body ? (
              <p className="mx-auto mt-5 max-w-[600px] whitespace-pre-line text-center text-sm leading-6 text-[#777777] sm:text-base sm:leading-7">
                {data.body}
              </p>
            ) : null}
          </PremiumReveal>
        </section>
      );
    }

    if (data.layout === "FOUNDER") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
        >
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12">
            <PremiumReveal>
              <div className="aspect-[4/5] max-h-[680px] overflow-hidden bg-[#F4F4F2]">
                <SectionImage src={data.imageUrl} alt={data.imageAlt} />
              </div>
            </PremiumReveal>
            <PremiumReveal delay={0.08} className="py-4 md:px-2">
              <EditorialCopy data={data} showPlaceholder={false} />
              {data.pullQuote ? (
                <blockquote className="mt-7 border-l border-[#202020]/30 pl-5 text-base leading-7 text-[#555555]">
                  {data.pullQuote}
                </blockquote>
              ) : null}
            </PremiumReveal>
          </div>
        </section>
      );
    }

    if (data.layout === "CLOSING") {
      return (
        <section
          id={sectionId}
          className="relative flex min-h-[62svh] items-center justify-center overflow-hidden bg-[#202020] text-white"
        >
          <ParallaxBackdrop
            src={data.imageUrl}
            alt={data.imageAlt}
            className="opacity-70"
            focalPoint={data.focalPoint}
          />
          <div className="absolute inset-0 bg-[#111820]/55" />
          <div className="relative z-10 mx-auto w-full max-w-[1000px] px-6 py-20 text-center [&_p]:text-center sm:px-8 lg:px-12">
            <EditorialCopy data={data} dark />
          </div>
        </section>
      );
    }

    if (data.layout === "REGIONS") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px]">
            <PremiumReveal className="mx-auto max-w-3xl text-center [&_p]:text-center [&_h2]:mx-auto">
              <EditorialCopy data={data} showPlaceholder={false} />
            </PremiumReveal>
            <div className="mt-10 grid grid-cols-1 border-y border-[#E5E5E5] sm:grid-cols-3 sm:divide-x sm:divide-[#E5E5E5]">
              {(data.items || []).map((item, index) => (
                <PremiumReveal
                  key={`${item.label}-${index}`}
                  delay={Math.min(index * 0.06, 0.18)}
                  className="px-5 py-6 text-center sm:px-7"
                >
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#999999]">
                    0{index + 1}
                  </p>
                  <h3 className="mt-3 font-sans text-sm font-medium uppercase tracking-[0.1em] text-[#202020]">
                    {item.label}
                  </h3>
                  {item.description ? (
                    <p className="mt-2 text-sm leading-6 text-[#777777]">
                      {item.description}
                    </p>
                  ) : null}
                </PremiumReveal>
              ))}
            </div>
          </div>
        </section>
      );
    }

    if (data.layout === "VALUES" || data.layout === "CREDENTIALS") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px]">
            <PremiumReveal className="mx-auto max-w-3xl text-center [&_p]:text-center [&_h2]:mx-auto">
              <EditorialCopy data={data} showPlaceholder={false} />
            </PremiumReveal>
            <div className="mt-8">
              <AboutEditorialItems
                items={data.items}
                variant={data.layout === "VALUES" ? "values" : "credentials"}
              />
            </div>
          </div>
        </section>
      );
    }

    if (data.layout === "TIMELINE") {
      return (
        <section
          id={sectionId}
          className="bg-white px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
        >
          <div className="mx-auto max-w-[1200px]">
            <PremiumReveal className="mx-auto max-w-3xl text-center [&_p]:text-center [&_h2]:mx-auto">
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

    return (
      <section
        id={sectionId}
        className="bg-white px-6 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20"
      >
        <div
          className={`mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-8 md:grid-cols-2 md:gap-12 ${
            data.layout === "SPLIT_RIGHT" ? "md:[&>div:first-child]:order-2" : ""
          }`}
        >
          <PremiumReveal>
            {data.imageUrl ? (
              <div className="aspect-[16/10] overflow-hidden bg-[#F4F4F2]">
                <SectionImage
                  src={data.imageUrl}
                  alt={data.imageAlt}
                  focalPoint={data.focalPoint}
                />
              </div>
            ) : null}
          </PremiumReveal>
          <PremiumReveal delay={0.08} className="py-4">
            <EditorialCopy data={data} showPlaceholder={false} />
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "HERO") {
    return (
      <section
        id={sectionId}
        className="relative min-h-[78svh] overflow-hidden bg-[#202020] text-white sm:min-h-[86svh]"
      >
        {data.videoUrl ? (
          <video
            className="absolute inset-0 h-full w-full object-cover"
            poster={data.posterUrl || data.imageUrl || undefined}
            autoPlay={!reduceMotion}
            muted
            loop
            playsInline
            aria-label={data.imageAlt || "Al Shaali Marine story video"}
          >
            <source src={data.videoUrl} type="video/mp4" />
          </video>
        ) : null}
        <ParallaxBackdrop
          src={data.imageUrl}
          alt={data.imageAlt}
          loading="eager"
          focalPoint={data.focalPoint}
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(32,32,32,.18)_0%,rgba(32,32,32,.1)_35%,rgba(32,32,32,.82)_100%)]" />
        <div className="absolute inset-x-0 top-1/2 h-px bg-white/15" />
        <div className="relative z-10 mx-auto grid min-h-[78svh] w-full max-w-[1440px] place-items-center px-6 py-28 text-center sm:min-h-[86svh] sm:px-8 lg:px-12">
          <PremiumReveal className="max-w-5xl [&_h1]:mx-auto [&_p]:mx-auto [&_p]:text-center">
            <h1 className="mx-auto text-center font-serif text-[60px] font-light uppercase leading-[1.02] tracking-tight text-white">
              {(data.title || "About Al Shaali").toUpperCase()}
            </h1>
            {data.body ? (
              <p className="mx-auto mt-6 max-w-2xl text-center text-base leading-8 text-white/75 sm:text-lg">
                {data.body}
              </p>
            ) : null}
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "HISTORY") {
    return (
      <section
        id={sectionId}
        className="bg-white px-6 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24"
      >
        <div className="mx-auto max-w-[760px] text-center">
          <PremiumReveal className="[&_p]:text-center">
            {data.eyebrow ? (
              <p className="mb-4 text-[10px] uppercase tracking-[0.32em] text-[#777777]">
                {data.eyebrow}
              </p>
            ) : null}
            <h2 className="mx-auto max-w-3xl text-center font-sans text-xl font-medium uppercase leading-tight tracking-[0.14em] text-[#202020] sm:text-2xl">
              {data.title}
            </h2>
            {data.body ? (
              <p className="mx-auto mt-6 max-w-[600px] whitespace-pre-line text-center text-sm leading-6 text-[#777777] sm:text-base sm:leading-7">
                {data.body}
              </p>
            ) : null}
          </PremiumReveal>
        </div>
      </section>
    );
  }

  if (data.layout === "TIMELINE") {
    return (
      <section
        id={sectionId}
        className="relative overflow-hidden bg-[#F2EFE8] px-6 py-20 sm:py-28 lg:px-12 lg:py-36"
      >
        <div className="absolute -right-8 top-8 select-none font-serif text-[30vw] leading-none text-[#202020]/[0.035] lg:text-[22vw]" aria-hidden="true">79</div>
        <div className="relative mx-auto max-w-[1440px]">
          <div className="grid items-end gap-8 lg:grid-cols-[1fr_320px]">
            <PremiumReveal>
              <EditorialCopy data={data} showPlaceholder={false} />
            </PremiumReveal>
            <PremiumReveal delay={0.08} className="hidden lg:block">
              <p className="border-l border-[#202020]/20 pl-6 text-sm leading-7 text-[#777777]">
                One continuous line of craft, carried from Ajman to the international water.
              </p>
            </PremiumReveal>
          </div>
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
        className="relative overflow-hidden bg-[#17191A] px-6 py-20 text-white sm:py-28 lg:px-12 lg:py-36"
      >
        <div className="absolute inset-y-0 left-[38%] hidden w-px bg-white/[0.08] lg:block" />
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <PremiumReveal className="lg:col-span-5">
            <div className="relative">
              <div className="absolute -left-4 -top-4 h-20 w-20 border-l border-t border-[#D2B887]/60" />
              <div className="aspect-[4/5] overflow-hidden bg-[#25282A]">
                <SectionImage src={data.imageUrl} alt={data.imageAlt} />
              </div>
              <p className="mt-4 text-[9px] uppercase tracking-[0.28em] text-white/45">
                {data.eyebrow || "Founder Portrait"}
              </p>
            </div>
          </PremiumReveal>
          <PremiumReveal className="lg:col-span-7 lg:pl-8" delay={0.08}>
            <EditorialCopy data={data} dark />
            {data.pullQuote ? (
              <blockquote className="mt-9 border-l border-[#D2B887] pl-5 sm:mt-12 sm:pl-8">
                {data.pullQuoteLabel ? (
                  <p className="text-[10px] uppercase tracking-[0.25em] text-[#D2B887]">
                    {data.pullQuoteLabel}
                  </p>
                ) : null}
                <p className="mt-3 max-w-2xl font-serif text-2xl leading-snug text-white sm:text-3xl">
                  {data.pullQuote}
                </p>
              </blockquote>
            ) : null}
            {Array.isArray(data.profiles) &&
            data.profiles.filter(
              (profile) =>
                !String(profile.demoStatus || "")
                  .toLowerCase()
                  .includes("not a confirmed employee")
            ).length ? (
              <div className="mt-10 grid grid-cols-1 gap-px border-y border-white/10 bg-white/10 sm:grid-cols-3">
                {data.profiles
                  .filter(
                    (profile) =>
                      !String(profile.demoStatus || "")
                        .toLowerCase()
                        .includes("not a confirmed employee")
                  )
                  .map((profile, index) => (
                  <article
                    key={`${profile.name}-${index}`}
                    className="bg-[#17191A]"
                  >
                    {profile.imageUrl ? (
                      <div className="aspect-[4/3] overflow-hidden grayscale">
                        <SectionImage
                          src={profile.imageUrl}
                          alt={profile.imageAlt || profile.name}
                        />
                      </div>
                    ) : null}
                    <div className="p-5">
                      {profile.demoStatus ? (
                        <p className="mb-3 text-[9px] uppercase tracking-[0.18em] text-white/45">
                          {profile.demoStatus}
                        </p>
                      ) : null}
                      <h3 className="font-serif text-xl text-white">
                        {profile.name}
                      </h3>
                      <p className="mt-1 text-[10px] uppercase tracking-[0.18em] text-[#D2B887]">
                        {profile.role}
                      </p>
                      {profile.bio ? (
                        <p className="mt-3 text-sm leading-6 text-white/55">
                          {profile.bio}
                        </p>
                      ) : null}
                    </div>
                  </article>
                ))}
              </div>
            ) : null}
            <div className="mt-10 border-t border-white/10 pt-5">
              <p className="font-serif text-xl italic text-white/60">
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
        <ParallaxBackdrop src={data.imageUrl} alt={data.imageAlt} focalPoint={data.focalPoint} />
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
        className="relative overflow-hidden bg-[#151C22] px-6 py-20 text-white sm:py-28 lg:px-12 lg:py-36"
      >
        <div className="pointer-events-none absolute right-[-5%] top-[-10%] select-none font-serif text-[32vw] leading-none text-white/[0.035]" aria-hidden="true">
          AS
        </div>
        <div className="relative mx-auto max-w-[1440px]">
          <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-end">
            <PremiumReveal>
              <EditorialCopy data={data} dark />
            </PremiumReveal>
            <PremiumReveal delay={0.08}>
              <p className="border-l border-white/20 pl-6 text-base leading-8 text-white/55 lg:mb-2">
                Ajman is the starting point. The design, build and ownership journey remains connected across the marine communities the company serves.
              </p>
            </PremiumReveal>
          </div>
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
        className="relative overflow-hidden bg-[#F4F1EA] px-6 py-20 sm:py-28 lg:px-12 lg:py-36"
      >
        <div className="absolute right-0 top-0 h-full w-[38%] border-l border-[#202020]/5 bg-[linear-gradient(135deg,transparent_49.8%,rgba(32,32,32,.04)_50%,transparent_50.2%)]" />
        <div className="relative mx-auto grid max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
          <PremiumReveal>
            <EditorialCopy data={data} />
          </PremiumReveal>
          <PremiumReveal delay={0.08}>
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
        className="relative flex min-h-[78svh] items-end overflow-hidden bg-[#202020] text-white"
      >
        <ParallaxBackdrop
          src={data.imageUrl}
          alt={data.imageAlt}
          className="opacity-70"
          focalPoint={data.focalPoint}
        />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(21,28,34,.95)_0%,rgba(21,28,34,.18)_78%,rgba(21,28,34,.3)_100%)]" />
        <div className="absolute left-6 top-8 h-16 w-px bg-white/40 sm:left-12" />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-16 pt-32 sm:px-8 lg:px-12 lg:pb-20">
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
      className="overflow-hidden border-b border-[#E5E5E5] bg-white px-6 py-20 sm:py-28 lg:px-12 lg:py-36"
    >
      <div
        className={`mx-auto grid max-w-[1440px] grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-10 ${
          imageFirst ? "" : "lg:[&>div:first-child]:order-2"
        }`}
      >
        <PremiumReveal className="lg:col-span-7">
          {data.imageUrl ? (
            <div className={`relative ${imageFirst ? "lg:pr-12" : "lg:pl-12"}`}>
              <div className="absolute -bottom-5 left-8 h-24 w-24 border-b border-l border-[#202020]/20" />
              <div className="relative aspect-[16/10] overflow-hidden bg-[#F4F4F2]">
                <SectionImage src={data.imageUrl} alt={data.imageAlt} focalPoint={data.focalPoint} />
              </div>
            </div>
          ) : (
            <div className="aspect-[16/11] bg-[#F4F4F2]" aria-hidden="true" />
          )}
        </PremiumReveal>
        <PremiumReveal className="lg:col-span-5 lg:px-6" delay={0.08}>
          <EditorialCopy data={data} />
        </PremiumReveal>
      </div>
    </section>
  );
}
