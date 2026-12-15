/**
 * Modular 60fps Scroll Choreography Engine (vanilla JS + requestAnimationFrame + IntersectionObserver)
 * Drives the 180-frame canvas hero scrub + La Pausa 6-section scroll experience.
 */

export function initLaPausaAnimations({
  root,
  heroScrollEl,
  heroCanvasEl,
  heroSpecsEl,
  heroSpecsValueEl,
  heroSpecsLabelEl,
  featureStripEl,
  journeyScrollEl,
  journeyStageEl,
  journeyVideoEl,
  mosaicGridEl,
  mosaicCaptionEl,
  anchorScrollEl,
  frameCount = 180,
  framePath = (n) => `/Assets/frames/frame_${String(n).padStart(4, "0")}.webp`,
  specs = [],
  onFramesProgress,
  onFramesReady,
  onJourneyPhaseChange,
  onReelIndexChange,
  onAnchorIndexChange,
  anchorCount = 4,
}) {
  if (typeof window === "undefined" || !root) return () => {};

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

  // ---- 180-Frame Preloader & Object-Fit: Cover Canvas Renderer ----
  const frames = new Array(frameCount);
  let loadedCount = 0;
  let currentFrameIndex = -1;
  let loaderReleased = false;
  const ctx = heroCanvasEl ? heroCanvasEl.getContext("2d") : null;

  const releaseLoader = () => {
    if (loaderReleased) return;
    loaderReleased = true;
    onFramesProgress?.(100);
    onFramesReady?.();
  };

  // 5-second fallback timeout so the preloader never hangs
  const loaderFallbackTimer = setTimeout(releaseLoader, 5000);

  const drawFrame = (index) => {
    if (!ctx || !heroCanvasEl) return;
    let i = index;
    while (i >= 0 && !frames[i]) i--;
    if (i < 0) {
      i = index;
      while (i < frameCount && !frames[i]) i++;
      if (i >= frameCount) return;
    }
    const img = frames[i];
    if (!img || !img.naturalWidth) return;

    const cw = heroCanvasEl.width;
    const ch = heroCanvasEl.height;
    if (!cw || !ch) return;

    const scale = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
    const sw = cw / scale;
    const sh = ch / scale;
    const sx = (img.naturalWidth - sw) * 0.5;
    const sy = (img.naturalHeight - sh) * 0.35;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, sx, sy, sw, sh, 0, 0, cw, ch);
  };

  const resizeCanvas = () => {
    if (!heroCanvasEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    heroCanvasEl.width = Math.max(1, heroCanvasEl.clientWidth * dpr);
    heroCanvasEl.height = Math.max(1, heroCanvasEl.clientHeight * dpr);
    if (currentFrameIndex >= 0) drawFrame(currentFrameIndex);
  };

  resizeCanvas();

  if (heroCanvasEl && ctx) {
    for (let n = 1; n <= frameCount; n++) {
      const img = new window.Image();
      const idx = n - 1;
      const handleDone = (ok) => {
        if (ok) frames[idx] = img;
        loadedCount++;
        const pct = Math.min(100, Math.round((loadedCount / frameCount) * 100));
        onFramesProgress?.(pct);

        if (ok && currentFrameIndex === -1) {
          currentFrameIndex = 0;
          drawFrame(0);
        }
        if (loadedCount >= frameCount) {
          clearTimeout(loaderFallbackTimer);
          releaseLoader();
        }
      };
      img.onload = () => handleDone(true);
      img.onerror = () => handleDone(false);
      img.src = framePath(n);
    }
  } else {
    clearTimeout(loaderFallbackTimer);
    releaseLoader();
  }

  const getProgress = (el) => {
    if (!el) return 0;
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return 0;
    const scrolled = -el.getBoundingClientRect().top;
    return clamp(scrolled / scrollable, 0, 1);
  };

  let targetHero = 0;
  let smoothHero = 0;
  let targetJourney = 0;
  let smoothJourney = 0;
  let rafId = null;

  let lastPhase = -1;
  let lastReel = -1;
  let lastAnchor = -1;

  const applyHero = (p) => {
    const frameIdx = Math.round(p * (frameCount - 1));
    if (frameIdx !== currentFrameIndex) {
      currentFrameIndex = frameIdx;
      drawFrame(frameIdx);
    }

    const SPECS_START = 0.06;
    const SPECS_END = 0.84;
    const SPECS_WINDOW = (SPECS_END - SPECS_START) / Math.max(specs.length, 1);
    const FEATURE_FADE_START = SPECS_START + SPECS_WINDOW;
    const FEATURE_FADE_END = FEATURE_FADE_START + 0.08;

    if (featureStripEl) {
      const ft = (p - FEATURE_FADE_START) / (FEATURE_FADE_END - FEATURE_FADE_START);
      featureStripEl.style.opacity = String(1 - clamp(ft, 0, 1));
    }

    if (heroSpecsEl && heroSpecsValueEl && heroSpecsLabelEl && specs.length > 0) {
      if (p < SPECS_START || p >= SPECS_END) {
        heroSpecsEl.style.opacity = "0";
      } else {
        const rel = p - SPECS_START;
        const idx = Math.min(Math.floor(rel / SPECS_WINDOW), specs.length - 1);
        const localT = (rel - idx * SPECS_WINDOW) / SPECS_WINDOW;
        const spec = specs[idx];

        let op = 1;
        let countT = 1;
        if (localT < 0.35) {
          const f = localT / 0.35;
          op = f;
          countT = easeOutCubic(f);
        } else if (localT < 0.75) {
          op = 1;
          countT = 1;
        } else {
          op = 1 - (localT - 0.75) / 0.25;
          countT = 1;
        }

        const current = spec.value * countT;
        const formatted = spec.decimals ? current.toFixed(spec.decimals) : String(Math.round(current));
        heroSpecsValueEl.textContent = `${spec.prefix || ""}${formatted}${spec.suffix || ""}`;
        heroSpecsLabelEl.textContent = spec.label;
        heroSpecsEl.style.opacity = String(op);
        heroSpecsEl.style.transform = `translate(-50%, -50%) scale(${0.9 + 0.1 * op})`;
      }
    }
  };

  const applyJourney = (p) => {
    let stageScale = 1;
    let stageRadius = 0;
    if (p < 0.1) {
      const t = p / 0.1;
      stageScale = 0.86 + 0.14 * t;
      stageRadius = 24 * (1 - t);
    } else if (p > 0.78) {
      const t = clamp((p - 0.78) / 0.18, 0, 1);
      stageScale = 1 - 0.67 * easeOutCubic(t);
      stageRadius = 16 * t;
    }

    if (journeyStageEl && !reduceMotion) {
      journeyStageEl.style.transform = `scale(${stageScale})`;
      journeyStageEl.style.borderRadius = `${stageRadius}px`;
    }

    if (journeyVideoEl && !reduceMotion) {
      let blurPx = 0;
      if (p < 0.32) {
        blurPx = 20 * (1 - p / 0.32);
      } else if (p >= 0.42 && p < 0.74) {
        blurPx = 24;
      } else {
        blurPx = 0;
      }
      journeyVideoEl.style.filter = `blur(${blurPx.toFixed(1)}px)`;
    }

    if (mosaicGridEl) {
      const mOp = p > 0.78 ? clamp((p - 0.78) / 0.12, 0, 1) : 0;
      mosaicGridEl.style.opacity = String(mOp);
    }

    if (mosaicCaptionEl) {
      mosaicCaptionEl.classList.toggle("is-active", p > 0.85);
    }

    let phase = 0;
    if (p < 0.14) phase = 0;
    else if (p < 0.28) phase = 1;
    else if (p < 0.42) phase = 2;
    else if (p < 0.74) {
      phase = 3;
      const reelNorm = (p - 0.42) / (0.74 - 0.42);
      const reelIdx = Math.min(4, Math.max(0, Math.floor(reelNorm * 5)));
      if (reelIdx !== lastReel) {
        lastReel = reelIdx;
        onReelIndexChange?.(reelIdx);
      }
    } else if (p < 0.82) {
      phase = 4;
    } else {
      phase = 5;
    }

    if (phase !== lastPhase) {
      lastPhase = phase;
      onJourneyPhaseChange?.(phase);
    }
  };

  const applyAnchor = () => {
    const p = getProgress(anchorScrollEl);
    if (p > 0.02 && p < 0.98) {
      const idx = Math.min(anchorCount - 1, Math.max(0, Math.floor(p * anchorCount)));
      if (idx !== lastAnchor) {
        lastAnchor = idx;
        onAnchorIndexChange?.(idx);
      }
    }
  };

  const tick = () => {
    const dHero = targetHero - smoothHero;
    const dJourney = targetJourney - smoothJourney;

    smoothHero += dHero * 0.08;
    smoothJourney += dJourney * 0.08;

    applyHero(smoothHero);
    applyJourney(smoothJourney);
    applyAnchor();

    if (Math.abs(dHero) > 0.0002 || Math.abs(dJourney) > 0.0002) {
      rafId = requestAnimationFrame(tick);
    } else {
      smoothHero = targetHero;
      smoothJourney = targetJourney;
      applyHero(smoothHero);
      applyJourney(smoothJourney);
      rafId = null;
    }
  };

  const onScroll = () => {
    targetHero = getProgress(heroScrollEl);
    targetJourney = getProgress(journeyScrollEl);
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const onResize = () => {
    resizeCanvas();
    onScroll();
  };

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-inview");
        }
      });
    },
    { threshold: 0.1 }
  );
  root.querySelectorAll("[data-observe]").forEach((el) => io.observe(el));

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  onScroll();

  return () => {
    clearTimeout(loaderFallbackTimer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    io.disconnect();
    if (rafId !== null) cancelAnimationFrame(rafId);
  };
}
