"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";

export default function CurtainPreloader() {
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const hasLoaded = sessionStorage.getItem("asm_loaded");
    if (hasLoaded) {
      setLoading(false);
      return;
    }

    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(() => {
            setLoading(false);
            sessionStorage.setItem("asm_loaded", "true");
          }, 350);
          return 100;
        }
        return prev + 5;
      });
    }, 40);

    return () => clearInterval(interval);
  }, []);

  return (
    <AnimatePresence>
      {loading && (
        <motion.div
          initial={{ y: 0 }}
          exit={{ y: "-100%", transition: { duration: 0.8, ease: [0.77, 0, 0.175, 1] } }}
          className="fixed inset-0 z-[99999] bg-white flex flex-col items-center justify-center select-none"
        >
          {/* Central Logo & Emblem */}
          <div className="relative z-10 flex flex-col items-center text-center px-6">
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 10 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: "easeOut" }}
              className="relative w-60 sm:w-72 h-16 sm:h-20 mb-6"
            >
              <Image
                src="/assets/al-shaali-logo-dark.png"
                alt="Al Shaali Marine"
                fill
                priority
                sizes="288px"
                className="object-contain"
              />
            </motion.div>

            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25, duration: 0.7 }}
              className="font-sans text-[10px] tracking-[0.35em] uppercase text-[#777777] mb-2 font-medium"
            >
              Shipyard Group · Ajman, UAE · Est. 1979
            </motion.p>

            <motion.h2
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.7 }}
              className="font-sans text-2xl md:text-3xl text-[#202020] font-light tracking-wide mb-8"
            >
              الشعالي مارين
            </motion.h2>

            {/* Minimal Progress Bar */}
            <div className="w-48 flex flex-col items-center">
              <div className="w-full h-[1px] bg-[#E5E5E5] relative overflow-hidden mb-2.5">
                <motion.div
                  className="absolute left-0 top-0 bottom-0 bg-[#202020]"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="font-mono text-[9px] tracking-widest text-[#777777]">
                {progress}%
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
