"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

const LUXURY_EASE = [0.16, 1, 0.3, 1];

function LuxuryImage({
  src,
  alt,
  className = "",
  loading = "lazy",
  focalPoint = "",
}) {
  const reduceMotion = useReducedMotion();
  if (!src) return null;

  return (
    <motion.img
      src={src}
      alt={alt || ""}
      loading={loading}
      className={`h-full w-full object-cover ${className}`}
      style={focalPoint ? { objectPosition: focalPoint } : undefined}
      whileHover={reduceMotion ? undefined : { scale: 1.04 }}
      transition={{ duration: 1.25, ease: [0.22, 1, 0.36, 1] }}
    />
  );
}

function ParallaxImageLayer({
  src,
  alt,
  loading = "lazy",
  focalPoint = "",
  className = "",
  range = ["-6%", "6%"],
}) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], range);

  return (
    <motion.div
      ref={ref}
      style={reduceMotion ? undefined : { y }}
      className={`absolute inset-x-0 -inset-y-[8%] ${className}`}
      aria-hidden="true"
    >
      <LuxuryImage
        src={src}
        alt={alt}
        loading={loading}
        focalPoint={focalPoint}
      />
    </motion.div>
  );
}

function RevealBlock({ children, className = "", delay = 0, y = 26 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{
        duration: reduceMotion ? 0 : 0.9,
        delay: reduceMotion ? 0 : delay,
        ease: LUXURY_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function ClipMaskFrame({ children, className = "", delay = 0 }) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : { clipPath: "inset(10% 0% 0% 0%)", opacity: 0.4, scale: 1.04 }
      }
      whileInView={{ clipPath: "inset(0% 0% 0% 0%)", opacity: 1, scale: 1 }}
      viewport={{ once: true, margin: "-70px" }}
      transition={{
        duration: reduceMotion ? 0 : 1.15,
        delay: reduceMotion ? 0 : delay,
        ease: LUXURY_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function BrandAboutHero({ sectionId, data }) {
  const heroRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !heroRef.current) return;

    let cancelled = false;
    let context;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (cancelled || !heroRef.current) return;
        const gsap = gsapModule.gsap || gsapModule.default;
        const ScrollTrigger =
          scrollTriggerModule.ScrollTrigger || scrollTriggerModule.default;
        gsap.registerPlugin(ScrollTrigger);

        context = gsap.context(() => {
          gsap.fromTo(
            "[data-hero-media]",
            { scale: 1.09, opacity: 0.75 },
            { scale: 1, opacity: 1, duration: 1.8, ease: "power3.out" }
          );
          gsap.fromTo(
            "[data-hero-rule]",
            { scaleX: 0 },
            { scaleX: 1, duration: 1.2, delay: 0.35, ease: "power3.out" }
          );
        }, heroRef.current);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [reduceMotion]);

  return (
    <section
      id={sectionId}
      ref={heroRef}
      className="relative flex min-h-[76svh] items-center overflow-hidden bg-[#0B1720] text-white sm:min-h-[82svh] lg:min-h-[min(86svh,880px)]"
    >
      <div data-hero-media className="absolute inset-0">
        <ParallaxImageLayer
          src={data.imageUrl}
          alt={data.imageAlt}
          loading="eager"
          focalPoint={data.focalPoint}
          range={["-5%", "7%"]}
        />
      </div>

      {/* Cinematic navy & charcoal atmospheric scrims */}
      <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(11,23,32,0.92)_0%,rgba(11,23,32,0.72)_46%,rgba(11,23,32,0.22)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(11,23,32,0.68)_0%,transparent_48%,rgba(11,23,32,0.35)_100%)]" />

      {/* Subtle architectural champagne-bronze frame */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 inset-y-6 border border-[#C8A97E]/15 sm:inset-x-10 sm:inset-y-8 lg:inset-x-14"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-6 pb-20 pt-32 sm:px-10 sm:pb-24 sm:pt-36 lg:px-14">
        <motion.nav
          aria-label="Breadcrumb"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.7, ease: LUXURY_EASE }}
          className="mb-12 text-[10px] uppercase tracking-[0.24em] text-white/60 sm:mb-16"
        >
          <Link href="/" className="transition-colors hover:text-[#D4B78C]">
            Home
          </Link>
          <span className="mx-3 text-[#C8A97E]/60" aria-hidden="true">
            /
          </span>
          <span aria-current="page" className="text-white/95">
            About us
          </span>
        </motion.nav>

        {data.eyebrow ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.8,
              delay: reduceMotion ? 0 : 0.1,
              ease: LUXURY_EASE,
            }}
            className="flex items-center gap-4"
          >
            <span
              data-hero-rule
              aria-hidden="true"
              className="h-px w-10 origin-left bg-[#C8A97E]"
            />
            <p className="text-[10px] uppercase tracking-[0.32em] text-[#D4B78C] sm:text-xs">
              {data.eyebrow}
            </p>
          </motion.div>
        ) : null}

        <motion.h1
          initial={reduceMotion ? false : { opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: reduceMotion ? 0 : 1.0,
            delay: reduceMotion ? 0 : 0.2,
            ease: LUXURY_EASE,
          }}
          className="mt-6 max-w-3xl font-serif text-5xl font-light leading-[0.96] tracking-[-0.03em] text-[#FAF8F4] sm:text-6xl lg:text-7xl xl:text-[5.5rem]"
        >
          {data.title}
        </motion.h1>

        {data.body ? (
          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.95,
              delay: reduceMotion ? 0 : 0.32,
              ease: LUXURY_EASE,
            }}
            className="mt-7 max-w-xl text-sm leading-7 text-[#E6E1D8]/85 sm:text-base sm:leading-8 text-justify hyphens-auto [text-align-last:left]"
          >
            {data.body}
          </motion.p>
        ) : null}

        {data.cta ? (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: reduceMotion ? 0 : 0.9,
              delay: reduceMotion ? 0 : 0.42,
              ease: LUXURY_EASE,
            }}
          >
            <Link
              href={data.cta.href}
              className="group mt-10 inline-flex w-fit items-center gap-4 border border-[#C8A97E]/45 bg-[#0B1720]/40 px-6 py-3.5 text-[10px] uppercase tracking-[0.24em] text-[#FAF8F4] backdrop-blur-sm transition-all duration-500 hover:border-[#D4B78C] hover:bg-[#C8A97E] hover:text-[#0B1720] sm:text-xs"
            >
              <span>{data.cta.label}</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-y-0.5"
              >
                ↓
              </span>
            </Link>
          </motion.div>
        ) : null}
      </div>

      {/* Minimalist vertical scroll hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 hidden h-12 w-px -translate-x-1/2 bg-gradient-to-b from-[#C8A97E]/70 to-transparent sm:block"
      />
    </section>
  );
}

function BrandAboutIntro({ sectionId, data }) {
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const paragraphs = (data.body || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  useEffect(() => {
    if (reduceMotion || !sectionRef.current) return;

    let cancelled = false;
    let context;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (cancelled || !sectionRef.current) return;
        const gsap = gsapModule.gsap || gsapModule.default;
        const ScrollTrigger =
          scrollTriggerModule.ScrollTrigger || scrollTriggerModule.default;
        gsap.registerPlugin(ScrollTrigger);

        context = gsap.context(() => {
          gsap.fromTo(
            "[data-intro-line]",
            { scaleX: 0 },
            {
              scaleX: 1,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: sectionRef.current,
                start: "top 75%",
                once: true,
              },
            }
          );
        }, sectionRef.current);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [reduceMotion]);

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="relative overflow-hidden bg-[#FAF8F4] px-6 py-20 sm:px-10 sm:py-24 lg:px-14 lg:py-32"
    >
      {/* Subtle architectural vertical hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px bg-[#E5DEC9]/60 lg:block"
      />

      <div className="relative mx-auto max-w-[1440px]">
        <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
          <RevealBlock>
            {data.eyebrow ? (
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-px w-6 bg-[#9A7D52]"
                />
                <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A7D52] sm:text-xs">
                  {data.eyebrow}
                </p>
              </div>
            ) : null}
            <h2 className="mt-6 max-w-xl font-serif text-4xl font-light leading-[1.04] tracking-[-0.025em] text-[#11222E] sm:text-5xl lg:text-[3.5rem]">
              {data.title}
            </h2>
          </RevealBlock>

          <RevealBlock delay={0.1} className="space-y-6 lg:pt-10">
            {paragraphs.map((paragraph, index) => (
              <p
                key={`${index}-${paragraph.slice(0, 20)}`}
                className="max-w-2xl text-sm leading-7 text-[#4E5A60] sm:text-base sm:leading-8 text-justify hyphens-auto [text-align-last:left]"
              >
                {paragraph}
              </p>
            ))}
          </RevealBlock>
        </div>

        {data.items?.length ? (
          <div className="relative mt-16 sm:mt-20">
            <div
              data-intro-line
              aria-hidden="true"
              className="h-px w-full origin-left bg-[#C8A97E]"
            />
            <div className="grid border-b border-[#DED6C6] sm:grid-cols-3 sm:divide-x sm:divide-[#DED6C6]">
              {data.items.map((item, index) => (
                <RevealBlock
                  key={`${item.label}-${index}`}
                  delay={Math.min(index * 0.08, 0.2)}
                  className="group border-b border-[#DED6C6] py-8 transition-colors duration-500 hover:bg-[#F3EFE6]/70 sm:border-b-0 sm:px-8 sm:py-10 sm:first:pl-0 sm:last:pr-0"
                >
                  <p className="font-serif text-3xl font-light leading-tight text-[#11222E] transition-colors duration-300 group-hover:text-[#9A7D52] sm:text-4xl">
                    {item.label}
                  </p>
                  {item.description ? (
                    <p className="mt-3 text-[9px] uppercase tracking-[0.22em] text-[#6E777A] sm:text-[10px]">
                      {item.description}
                    </p>
                  ) : null}
                </RevealBlock>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

function BrandAboutFounder({ sectionId, data }) {
  const paragraphs = (data.body || "")
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  return (
    <section
      id={sectionId}
      className="relative overflow-hidden bg-[#0F1B24] px-6 py-20 text-[#FAF8F4] sm:px-10 sm:py-28 lg:px-14 lg:py-36"
    >
      {/* Architectural background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-[41%] hidden w-px bg-white/[0.06] lg:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 top-12 h-96 w-96 rounded-full bg-[#C8A97E]/[0.04] blur-3xl"
      />

      <div className="relative mx-auto grid max-w-[1360px] items-center gap-12 md:grid-cols-[0.82fr_1.18fr] md:gap-16 lg:gap-24">
        <RevealBlock>
          <figure className="relative mx-auto max-w-[440px] md:mx-0">
            {/* Champagne-bronze architectural corner frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-3 -top-3 z-10 h-16 w-16 border-l border-t border-[#C8A97E]/70 sm:-left-4 sm:-top-4"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-3 z-10 h-16 w-16 border-b border-r border-[#C8A97E]/40 sm:-bottom-4 sm:-right-4"
            />

            <div data-cursor="image">
              <ClipMaskFrame className="aspect-[4/5] overflow-hidden bg-[#182834] shadow-[0_28px_70px_rgba(0,0,0,0.45)]">
                <LuxuryImage
                  src={data.imageUrl}
                  alt={data.imageAlt}
                  focalPoint={data.focalPoint}
                />
              </ClipMaskFrame>
            </div>

            {data.founderName || data.founderRole ? (
              <figcaption className="mt-6 border-t border-[#C8A97E]/35 pt-4">
                {data.founderName ? (
                  <p className="font-serif text-xl font-light tracking-wide text-[#FAF8F4]">
                    {data.founderName}
                  </p>
                ) : null}
                {data.founderRole ? (
                  <p className="mt-1.5 text-[9px] uppercase tracking-[0.22em] text-[#D4B78C] sm:text-[10px]">
                    {data.founderRole}
                  </p>
                ) : null}
              </figcaption>
            ) : null}
          </figure>
        </RevealBlock>

        <RevealBlock delay={0.1}>
          {data.eyebrow ? (
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]" />
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#D4B78C] sm:text-xs">
                {data.eyebrow}
              </p>
            </div>
          ) : null}

          <h2 className="mt-6 max-w-2xl font-serif text-4xl font-light leading-[1.04] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.5rem]">
            {data.title}
          </h2>

          <div className="mt-8 max-w-2xl space-y-5 border-l border-[#C8A97E]/30 pl-6">
            {paragraphs.map((paragraph, index) => (
              <p
                key={`${index}-${paragraph.slice(0, 20)}`}
                className="text-sm leading-7 text-[#E6E1D8]/80 sm:text-base sm:leading-8 text-justify hyphens-auto [text-align-last:left]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          {data.pullQuote ? (
            <blockquote className="mt-9 border-l-2 border-[#C8A97E] pl-6 font-serif text-xl italic leading-relaxed text-[#FAF8F4]/90 sm:text-2xl">
              {data.pullQuote}
            </blockquote>
          ) : null}
        </RevealBlock>
      </div>
    </section>
  );
}

function BrandAboutShipyard({ sectionId, data }) {
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    if (reduceMotion || !sectionRef.current) return;

    let cancelled = false;
    let context;

    Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
      .then(([gsapModule, scrollTriggerModule]) => {
        if (cancelled || !sectionRef.current) return;
        const gsap = gsapModule.gsap || gsapModule.default;
        const ScrollTrigger =
          scrollTriggerModule.ScrollTrigger || scrollTriggerModule.default;
        gsap.registerPlugin(ScrollTrigger);

        context = gsap.context(() => {
          gsap.fromTo(
            "[data-shipyard-item]",
            { opacity: 0, x: 24 },
            {
              opacity: 1,
              x: 0,
              duration: 0.85,
              stagger: 0.14,
              ease: "power3.out",
              scrollTrigger: {
                trigger: "[data-shipyard-list]",
                start: "top 78%",
                once: true,
              },
            }
          );
        }, sectionRef.current);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      context?.revert();
    };
  }, [reduceMotion]);

  return (
    <section
      id={sectionId}
      ref={sectionRef}
      className="bg-[#F4F0E8] px-6 py-20 sm:px-10 sm:py-24 lg:px-14 lg:py-32"
    >
      <div className="mx-auto max-w-[1440px]">
        <RevealBlock className="mb-12 max-w-3xl sm:mb-16">
          {data.eyebrow ? (
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-[#9A7D52]" />
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A7D52] sm:text-xs">
                {data.eyebrow}
              </p>
            </div>
          ) : null}
          <h2 className="mt-5 font-serif text-4xl font-light leading-[1.04] tracking-[-0.025em] text-[#11222E] sm:text-5xl lg:text-[3.5rem]">
            {data.title}
          </h2>
        </RevealBlock>

        <div className="grid items-start gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
          <RevealBlock>
            <figure className="relative" data-cursor="image">
              <ClipMaskFrame className="aspect-[4/3] overflow-hidden bg-[#D9D4C7] shadow-[0_24px_60px_rgba(17,34,46,0.12)]">
                <LuxuryImage
                  src={data.imageUrl}
                  alt={data.imageAlt}
                  focalPoint={data.focalPoint}
                />
              </ClipMaskFrame>
              {data.imageAlt ? (
                <figcaption className="mt-4 flex items-center gap-3 text-[9px] uppercase tracking-[0.18em] text-[#687174] sm:text-[10px]">
                  <span aria-hidden="true" className="h-px w-5 bg-[#C8A97E]" />
                  <span>{data.imageAlt}</span>
                </figcaption>
              ) : null}
            </figure>
          </RevealBlock>

          <div data-shipyard-list className="lg:pt-2">
            {(data.items || []).map((item, index) => (
              <article
                key={`${item.label}-${index}`}
                data-shipyard-item
                className="group grid grid-cols-[40px_1fr] gap-4 border-b border-[#D5CEBE] py-6 transition-colors duration-300 first:pt-0 hover:border-[#9A7D52] sm:grid-cols-[52px_1fr] sm:gap-5 sm:py-7"
              >
                <p className="pt-1.5 font-mono text-[10px] tracking-[0.2em] text-[#9A7D52]">
                  0{index + 1}
                </p>
                <div>
                  <h3 className="font-serif text-2xl font-light leading-tight text-[#11222E] transition-colors duration-300 group-hover:text-[#9A7D52] sm:text-3xl">
                    {item.label}
                  </h3>
                  {item.description ? (
                    <p className="mt-2.5 text-sm leading-6 text-[#525E64] sm:text-base sm:leading-7 text-justify hyphens-auto [text-align-last:left]">
                      {item.description}
                    </p>
                  ) : null}
                </div>
              </article>
            ))}

            {data.cta ? (
              <Link
                href={data.cta.href}
                className="group mt-9 inline-flex items-center gap-4 border border-[#11222E] bg-[#11222E] px-7 py-3.5 text-[10px] uppercase tracking-[0.22em] text-[#FAF8F4] transition-all duration-300 hover:border-[#9A7D52] hover:bg-[#9A7D52] sm:text-xs"
              >
                <span>{data.cta.label}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

function BrandAboutMap({ sectionId, data }) {
  return (
    <section
      id={sectionId}
      className="bg-[#FAF8F4] px-6 py-20 sm:px-10 sm:py-24 lg:px-14 lg:py-32"
    >
      <div className="mx-auto grid max-w-[1440px] items-center gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
        <RevealBlock>
          {data.eyebrow ? (
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-[#9A7D52]" />
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#9A7D52] sm:text-xs">
                {data.eyebrow}
              </p>
            </div>
          ) : null}

          <h2 className="mt-5 max-w-lg font-serif text-4xl font-light leading-[1.04] tracking-[-0.025em] text-[#11222E] sm:text-5xl lg:text-[3.5rem]">
            {data.title}
          </h2>

          {data.body ? (
            <p className="mt-6 max-w-md text-sm leading-7 text-[#525E64] sm:text-base sm:leading-8 text-justify hyphens-auto [text-align-last:left]">
              {data.body}
            </p>
          ) : null}

          {data.mapOriginLabel ? (
            <p className="mt-8 inline-flex items-center gap-3 border border-[#DED6C6] bg-white px-4 py-2.5 text-[10px] uppercase tracking-[0.2em] text-[#11222E] shadow-sm sm:text-xs">
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 shrink-0 text-[#9A7D52]"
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
            <div className="mt-8">
              <a
                href={data.cta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center gap-3 border-b border-[#9A7D52] pb-2 text-[10px] uppercase tracking-[0.22em] text-[#11222E] transition-colors hover:text-[#9A7D52] sm:text-xs"
              >
                <span>{data.cta.label}</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            </div>
          ) : null}
        </RevealBlock>

        <RevealBlock delay={0.1}>
          {data.mapEmbedUrl ? (
            <div className="relative p-2 sm:p-3 border border-[#DED6C6] bg-white shadow-[0_24px_64px_rgba(17,34,46,0.09)]">
              <div className="overflow-hidden border border-[#E8E3DA] bg-[#F4F0E8]">
                <iframe
                  src={data.mapEmbedUrl}
                  title={`Map showing ${data.mapOriginLabel || data.title}`}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="h-[340px] w-full border-0 sm:h-[420px] lg:h-[500px]"
                />
              </div>
            </div>
          ) : (
            <div className="flex min-h-[340px] items-center justify-center border border-[#D8DDDA] bg-white px-6 text-center sm:min-h-[420px] lg:min-h-[500px]">
              <p className="max-w-sm text-sm leading-7 text-[#596368]">
                Add a Google Maps embed URL in Admin to show this location.
              </p>
            </div>
          )}
        </RevealBlock>
      </div>
    </section>
  );
}

function BrandAboutClosing({ sectionId, data }) {
  return (
    <section
      id={sectionId}
      className="relative grid min-h-[520px] grid-cols-1 overflow-hidden bg-[#0B1720] text-[#FAF8F4] md:grid-cols-12"
    >
      {/* Left Editorial Panel */}
      <div className="relative z-10 flex flex-col justify-center px-6 py-16 sm:px-10 sm:py-20 lg:col-span-6 lg:px-16 lg:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-6 top-8 h-12 w-px bg-[#C8A97E]/45 sm:left-10 lg:left-16"
        />

        <RevealBlock>
          {data.eyebrow ? (
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-px w-6 bg-[#C8A97E]" />
              <p className="text-[10px] uppercase tracking-[0.28em] text-[#D4B78C] sm:text-xs">
                {data.eyebrow}
              </p>
            </div>
          ) : null}

          <h2 className="mt-6 max-w-xl font-serif text-4xl font-light leading-[1.03] tracking-[-0.025em] text-white sm:text-5xl lg:text-[3.5rem]">
            {data.title}
          </h2>

          {data.body ? (
            <p className="mt-6 max-w-lg text-sm leading-7 text-[#E6E1D8]/80 sm:text-base sm:leading-8 text-justify hyphens-auto [text-align-last:left]">
              {data.body}
            </p>
          ) : null}

          {data.cta ? (
            <Link
              href={data.cta.href}
              className="group mt-10 inline-flex w-fit items-center gap-4 border border-[#C8A97E] bg-[#C8A97E]/10 px-7 py-3.5 text-[10px] uppercase tracking-[0.24em] text-[#FAF8F4] transition-all duration-400 hover:bg-[#C8A97E] hover:text-[#0B1720] sm:text-xs"
            >
              <span>{data.cta.label}</span>
              <span
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1"
              >
                →
              </span>
            </Link>
          ) : null}
        </RevealBlock>
      </div>

      {/* Right Immersive Image Panel */}
      <div
        data-cursor="image"
        className="relative min-h-[320px] overflow-hidden bg-[#13222E] md:col-span-6 md:min-h-full"
      >
        <ClipMaskFrame className="absolute inset-0">
          <ParallaxImageLayer
            src={data.imageUrl}
            alt={data.imageAlt}
            focalPoint={data.focalPoint}
            range={["-5%", "5%"]}
          />
        </ClipMaskFrame>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B1720]/70 via-[#0B1720]/15 to-transparent md:from-[#0B1720]/85 md:via-transparent"
        />
      </div>
    </section>
  );
}

export default function BrandAboutSections({ sectionKey = "", content = {} }) {
  const data = content || {};
  const sectionId = sectionKey || undefined;

  switch (data.layout) {
    case "HERO":
      return <BrandAboutHero sectionId={sectionId} data={data} />;
    case "INTRO":
      return <BrandAboutIntro sectionId={sectionId} data={data} />;
    case "FOUNDER":
      return <BrandAboutFounder sectionId={sectionId} data={data} />;
    case "SHIPYARD":
      return <BrandAboutShipyard sectionId={sectionId} data={data} />;
    case "MAP":
      return <BrandAboutMap sectionId={sectionId} data={data} />;
    case "CONTACT":
      return <BrandAboutClosing sectionId={sectionId} data={data} />;
    default:
      return null;
  }
}
