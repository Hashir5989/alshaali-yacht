"use client";

import { useEffect, useState } from "react";
import { motion, useScroll } from "framer-motion";
import { ArrowUp } from "lucide-react";

export default function ScrollCompass() {
  const { scrollYProgress } = useScroll();
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      setShowScrollTop(latest > 0.08);
    });
  }, [scrollYProgress]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (!showScrollTop) return null;

  return (
    <div className="fixed bottom-6 right-6 z-40 hidden md:flex items-center">
      <motion.button
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.8 }}
        onClick={scrollToTop}
        title="Scroll to Top"
        className="w-10 h-10 rounded-full bg-white border border-[#E5E5E5] text-[#202020] hover:bg-[#202020] hover:text-white flex items-center justify-center transition-all duration-300 shadow-sm"
      >
        <ArrowUp className="w-4 h-4" />
      </motion.button>
    </div>
  );
}
