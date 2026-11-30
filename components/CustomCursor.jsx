"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

export default function CustomCursor() {
  const [mousePosition, setMousePosition] = useState({ x: -100, y: -100 });
  const [isHovered, setIsHovered] = useState(false);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(pointer: fine)").matches) {
      setIsVisible(true);
    } else {
      return;
    }

    const onMouseMove = (e) => {
      setMousePosition({ x: e.clientX, y: e.clientY });
    };

    const onMouseOver = (e) => {
      const target = e.target.closest("a, button, [role='button'], input, textarea, select, .cursor-pointer");
      setIsHovered(!!target);
    };

    window.addEventListener("mousemove", onMouseMove);
    document.addEventListener("mouseover", onMouseOver);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
    };
  }, []);

  if (!isVisible) return null;

  return (
    <motion.div
      className="fixed top-0 left-0 pointer-events-none z-[99999]"
      animate={{
        x: mousePosition.x - (isHovered ? 16 : 5),
        y: mousePosition.y - (isHovered ? 16 : 5),
        scale: isHovered ? 1.5 : 1,
      }}
      transition={{ type: "spring", damping: 30, stiffness: 400, mass: 0.1 }}
    >
      <div
        className={`rounded-full transition-all duration-200 ${
          isHovered
            ? "w-8 h-8 border border-[#202020] bg-[#202020]/10 backdrop-blur-[1px]"
            : "w-2.5 h-2.5 bg-[#202020]"
        }`}
      />
    </motion.div>
  );
}
