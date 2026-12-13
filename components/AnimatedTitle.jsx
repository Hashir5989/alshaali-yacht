"use client";

import { motion } from "framer-motion";

export default function AnimatedTitle({
  tagline,
  title,
  subtitle,
  align = "left",
  dark = false, // true when placed on dark media background, false for light/white backgrounds
  className = "",
}) {
  const words = title ? title.split(" ") : [];

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06, delayChildren: 0.08 },
    },
  };

  const wordAnimation = {
    hidden: { y: "115%", opacity: 0 },
    visible: {
      y: "0%",
      opacity: 1,
      transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const alignmentClass =
    align === "center"
      ? "text-center items-center"
      : align === "right"
      ? "text-end items-end"
      : "text-start items-start";

  return (
    <div className={`flex flex-col ${alignmentClass} ${className}`}>
      {/* Tagline / Eyebrow */}
      {tagline && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.5 }}
          className="flex items-center gap-2.5 mb-3.5"
        >
          <span className={`w-1 h-1 rounded-full ${dark ? "bg-white/70" : "bg-[#202020]"}`} />
          <span className={`font-sans text-[10.5px] tracking-[0.3em] uppercase font-medium ${dark ? "text-white/80" : "text-[#777777]"}`}>
            {tagline}
          </span>
        </motion.div>
      )}

      {/* Sliced Word Heading - Modern Minimalist Sans */}
      <motion.h2
        variants={container}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className={`font-sans text-3xl sm:text-4xl md:text-5xl font-light tracking-tight leading-[1.18] flex flex-wrap gap-x-[0.25em] gap-y-1 ${
          dark ? "text-white" : "text-[#202020]"
        }`}
      >
        {words.map((word, index) => (
          <span key={index} className="overflow-hidden inline-block pt-0.5 pb-2 -mb-2">
            <motion.span variants={wordAnimation} className="inline-block">
              {word}
            </motion.span>
          </span>
        ))}
      </motion.h2>

      {/* Subtitle / Descriptive Body */}
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className={`text-xs sm:text-sm mt-3.5 max-w-none w-full leading-relaxed font-normal ${
            align === "center" ? "!text-center" : align === "right" ? "!text-right" : "text-justify hyphens-auto [text-align-last:left]"
          } ${
            dark ? "text-white/75" : "text-[#777777]"
          }`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}
