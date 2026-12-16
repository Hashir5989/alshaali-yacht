/**
 * Modular 60fps Scroll Choreography Engine (vanilla JS + requestAnimationFrame + IntersectionObserver)
 * Drives the La Pausa 6-section scroll experience.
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
  frameCount = 270,
  framePath = (n) => `/assets/frames/frame_${String(n).padStart(4, "0")}.webp`,
  onFramesProgress,
  onFramesReady,
  specs = [],
  onJourneyPhaseChange,
  onReelIndexChange,
  onAnchorIndexChange,
  anchorCount = 4,
}) {
  if (typeof window === "undefined" || !root) return () => {};

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp = (v, min = 0, max = 1) => Math.min(max, Math.max(min, v));
  const easeOutCubic = (x) => 1 - Math.pow(1 - x, 3);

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
  let currentFrameIndex = -1;
  let isDisposed = false;

  // -------- Progressive Hero Canvas + Fast Preloader --------
  const images = new Array(frameCount).fill(null);
  const loadedFlags = new Array(frameCount).fill(false);
  const ctx = heroCanvasEl ? heroCanvasEl.getContext("2d") : null;

  const resizeCanvas = () => {
    if (!heroCanvasEl) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = heroCanvasEl.clientWidth || window.innerWidth;
    const h = heroCanvasEl.clientHeight || window.innerHeight;
    if (heroCanvasEl.width !== Math.round(w * dpr) || heroCanvasEl.height !== Math.round(h * dpr)) {
      heroCanvasEl.width = Math.round(w * dpr);
      heroCanvasEl.height = Math.round(h * dpr);
    }
  };

  const findNearestLoaded = (targetIdx) => {
    if (loadedFlags[targetIdx]) return images[targetIdx];
    for (let offset = 1; offset < frameCount; offset += 1) {
      if (targetIdx - offset >= 0 && loadedFlags[targetIdx - offset]) {
        return images[targetIdx - offset];
      }
      if (targetIdx + offset < frameCount && loadedFlags[targetIdx + offset]) {
        return images[targetIdx + offset];
      }
    }
    return null;
  };

  const drawFrame = (idx) => {
    if (!ctx || !heroCanvasEl) return;
    const img = findNearestLoaded(clamp(idx, 0, frameCount - 1));
    if (!img || !img.naturalWidth) return;

    const cw = heroCanvasEl.width;
    const ch = heroCanvasEl.height;
    if (!cw || !ch) return;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(cw / iw, ch / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (cw - dw) * 0.5;
    const dy = (ch - dh) * 0.5;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(img, dx, dy, dw, dh);
  };

  resizeCanvas();

  // Pick ~18 evenly spaced keyframes for fast instant boot (< 0.5s), then stream the rest
  const bootIndices = [];
  const step = Math.max(1, Math.floor(frameCount / 18));
  for (let i = 0; i < frameCount; i += step) bootIndices.push(i);
  if (bootIndices[bootIndices.length - 1] !== frameCount - 1) bootIndices.push(frameCount - 1);
  const bootSet = new Set(bootIndices);
  const restIndices = [];
  for (let i = 0; i < frameCount; i += 1) {
    if (!bootSet.has(i)) restIndices.push(i);
  }

  let bootDone = false;
  let bootLoaded = 0;

  const finishBoot = () => {
    if (bootDone || isDisposed) return;
    bootDone = true;
    onFramesProgress?.(100);
    onFramesReady?.();
    drawFrame(Math.max(0, currentFrameIndex));

    // Stream remaining frames silently in background batches of 6
    let cursor = 0;
    const CONCURRENCY = 6;
    const pumpNext = () => {
      if (isDisposed || cursor >= restIndices.length) return;
      const idx = restIndices[cursor++];
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (isDisposed) return;
        images[idx] = img;
        loadedFlags[idx] = true;
        if (idx === currentFrameIndex) drawFrame(idx);
        pumpNext();
      };
      img.onerror = () => {
        if (!isDisposed) pumpNext();
      };
      img.src = framePath(idx + 1);
    };
    for (let k = 0; k < Math.min(CONCURRENCY, restIndices.length); k += 1) {
      pumpNext();
    }
  };

  const fallbackTimer = setTimeout(finishBoot, 2000);

  bootIndices.forEach((idx) => {
    const img = new window.Image();
    img.decoding = "async";
    const onSettle = (ok) => {
      if (isDisposed) return;
      if (ok) {
        images[idx] = img;
        loadedFlags[idx] = true;
        if (idx === 0) drawFrame(0);
      }
      bootLoaded += 1;
      const pct = Math.min(100, Math.round((bootLoaded / bootIndices.length) * 100));
      onFramesProgress?.(pct);
      if (bootLoaded >= bootIndices.length) {
        clearTimeout(fallbackTimer);
        finishBoot();
      }
    };
    img.onload = () => onSettle(true);
    img.onerror = () => onSettle(false);
    img.src = framePath(idx + 1);
  });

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
    if (p > 0.78) {
      const t = clamp((p - 0.78) / 0.18, 0, 1);
      stageScale = 1 - 0.67 * easeOutCubic(t);
      stageRadius = 16 * t;
    }

    if (journeyStageEl && !reduceMotion) {
      journeyStageEl.style.transform = `scale(${stageScale})`;
      journeyStageEl.style.borderRadius = `${stageRadius}px`;
    }

    if (journeyVideoEl && !reduceMotion) {
      journeyVideoEl.style.filter = "none";
      const enterOp = p < 0.04 ? clamp(p / 0.04, 0.35, 1) : 1;
      journeyVideoEl.style.opacity = String(enterOp);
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
    drawFrame(Math.max(0, currentFrameIndex));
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
    isDisposed = true;
    clearTimeout(fallbackTimer);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    io.disconnect();
    if (rafId !== null) cancelAnimationFrame(rafId);
  };
}
