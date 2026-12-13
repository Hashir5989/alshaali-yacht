"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion, useReducedMotion } from "framer-motion";

const NATIVE_CURSOR_SELECTOR =
  "iframe, textarea, select, input:not([type='button']):not([type='submit']):not([type='reset']), [contenteditable='true'], [data-native-cursor]";
const INTERACTIVE_SELECTOR =
  "a, button, [role='button'], input[type='button'], input[type='submit'], input[type='reset']";
const IMAGE_SELECTOR = "[data-cursor='image'], img, video";

export default function ShipCompassCursor() {
  const reduceMotion = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState("default"); // "default" | "interactive" | "image"
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const anyFinePointer = window.matchMedia("(any-pointer: fine)");
    const coarseOnly = window.matchMedia("(pointer: coarse) and (hover: none)");

    const updateEnabled = () => {
      const hasFinePointer = anyFinePointer.matches && !coarseOnly.matches;
      setEnabled(hasFinePointer && !reduceMotion);
    };

    updateEnabled();
    anyFinePointer.addEventListener("change", updateEnabled);
    coarseOnly.addEventListener("change", updateEnabled);

    return () => {
      anyFinePointer.removeEventListener("change", updateEnabled);
      coarseOnly.removeEventListener("change", updateEnabled);
    };
  }, [reduceMotion]);

  useEffect(() => {
    if (!enabled || !dotRef.current || !ringRef.current) return;

    const cursorAttribute = "data-ship-compass-cursor";
    document.documentElement.setAttribute(cursorAttribute, "enabled");

    const styleElement = document.createElement("style");
    styleElement.textContent = `
      html[${cursorAttribute}="enabled"] body,
      html[${cursorAttribute}="enabled"] body * {
        cursor: none !important;
      }
      html[${cursorAttribute}="enabled"] input,
      html[${cursorAttribute}="enabled"] textarea,
      html[${cursorAttribute}="enabled"] [contenteditable="true"],
      html[${cursorAttribute}="enabled"] [contenteditable="true"] * {
        cursor: text !important;
      }
      html[${cursorAttribute}="enabled"] input[type="checkbox"],
      html[${cursorAttribute}="enabled"] input[type="radio"],
      html[${cursorAttribute}="enabled"] input[type="range"],
      html[${cursorAttribute}="enabled"] select,
      html[${cursorAttribute}="enabled"] iframe,
      html[${cursorAttribute}="enabled"] [data-native-cursor] {
        cursor: auto !important;
      }
    `;
    document.head.appendChild(styleElement);

    const dotEl = dotRef.current;
    const ringEl = ringRef.current;

    gsap.set([dotEl, ringEl], {
      xPercent: -50,
      yPercent: -50,
    });

    const dotX = gsap.quickTo(dotEl, "x", { duration: 0.06, ease: "power3.out" });
    const dotY = gsap.quickTo(dotEl, "y", { duration: 0.06, ease: "power3.out" });
    const ringX = gsap.quickTo(ringEl, "x", { duration: 0.24, ease: "power3.out" });
    const ringY = gsap.quickTo(ringEl, "y", { duration: 0.24, ease: "power3.out" });

    let hasMoved = false;

    const handlePointerMove = (event) => {
      const target = event.target;
      if (!(target instanceof Element)) return;

      if (target.closest(NATIVE_CURSOR_SELECTOR)) {
        setVisible(false);
        setCursorMode("default");
        return;
      }

      if (!hasMoved) {
        hasMoved = true;
        gsap.set([dotEl, ringEl], { x: event.clientX, y: event.clientY });
      } else {
        dotX(event.clientX);
        dotY(event.clientY);
        ringX(event.clientX);
        ringY(event.clientY);
      }

      setVisible(true);
      setCursorMode(
        target.closest(INTERACTIVE_SELECTOR)
          ? "interactive"
          : target.closest(IMAGE_SELECTOR)
            ? "image"
            : "default"
      );
    };

    const handlePointerDown = () => setPressed(true);
    const handlePointerUp = () => setPressed(false);

    const hideCursor = () => {
      setVisible(false);
      setPressed(false);
      setCursorMode("default");
    };

    const handleTouchStart = () => {
      setEnabled(false);
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointerup", handlePointerUp, { passive: true });
    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    document.addEventListener("pointerleave", hideCursor);
    window.addEventListener("blur", hideCursor);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("touchstart", handleTouchStart);
      document.removeEventListener("pointerleave", hideCursor);
      window.removeEventListener("blur", hideCursor);
      styleElement.remove();
      document.documentElement.removeAttribute(cursorAttribute);
      gsap.killTweensOf([dotEl, ringEl]);
    };
  }, [enabled]);

  if (!enabled) return null;

  const isInteractive = cursorMode === "interactive";
  const isImage = cursorMode === "image";

  const ringSize = isImage ? 56 : isInteractive ? 40 : 28;
  const ringScale = !visible ? 0.5 : pressed ? 0.78 : 1;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {/* Trailing Minimal Animated Ring */}
      <div ref={ringRef} className="fixed left-0 top-0">
        <motion.div
          animate={{
            width: ringSize,
            height: ringSize,
            scale: ringScale,
            opacity: visible ? 1 : 0,
            backgroundColor: isImage
              ? "rgba(11, 23, 32, 0.58)"
              : isInteractive
                ? "rgba(200, 169, 126, 0.12)"
                : "rgba(200, 169, 126, 0)",
            borderColor: isImage
              ? "rgba(200, 169, 126, 0.9)"
              : isInteractive
                ? "rgba(212, 183, 140, 0.95)"
                : "rgba(200, 169, 126, 0.7)",
          }}
          transition={{ type: "spring", stiffness: 320, damping: 26, mass: 0.5 }}
          className="relative flex items-center justify-center rounded-full border backdrop-blur-[2px]"
        >
          <motion.span
            animate={{ opacity: isImage && visible ? 1 : 0, scale: isImage ? 1 : 0.8 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="font-sans text-[8.5px] font-medium uppercase tracking-[0.22em] text-[#FAF8F4]"
          >
            Explore
          </motion.span>
        </motion.div>
      </div>

      {/* Minimal Champagne Core Dot */}
      <div ref={dotRef} className="fixed left-0 top-0">
        <motion.div
          animate={{
            scale: !visible || isImage ? 0 : pressed ? 0.7 : isInteractive ? 0.75 : 1,
            opacity: !visible || isImage ? 0 : 1,
            backgroundColor: isInteractive ? "#D4B78C" : "#C8A97E",
          }}
          transition={{ type: "spring", stiffness: 450, damping: 28 }}
          className="h-1.5 w-1.5 rounded-full"
        />
      </div>
    </div>
  );
}
