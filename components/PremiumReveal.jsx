"use client";

import { motion, useReducedMotion } from "framer-motion";

export default function PremiumReveal({
  children,
  className = "",
  delay = 0,
  y = 24,
  once = true,
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, margin: "-80px" }}
      transition={{ duration: reduceMotion ? 0 : 0.75, delay, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
