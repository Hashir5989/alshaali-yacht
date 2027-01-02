import { createExteriorGrade } from "./exteriorGrade";

/**
 * Modular 60fps Scroll Choreography Engine (vanilla JS + requestAnimationFrame)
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
  frameCount = 360,
  framePath = (n) => `/assets/frames/frame_${String(n).padStart(4, "0")}.webp`,
  detailFramePath,
  onFramesReady,
  specs = [],
  journeyControls,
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
  let smoothAnchor = 0;
  let targetAnchor = 0;
  let rafId = null;

  let lastTick = null;
  let lastReel = -1;
  let lastAnchor = -1;
  let currentFrameIndex = -1;
  let isDisposed = false;

  // -------- Progressive Hero Canvas + Fast Preloader --------
  const images = new Array(frameCount).fill(null);
  const loadedFlags = new Array(frameCount).fill(false);
  const ctx = heroCanvasEl ? heroCanvasEl.getContext("2d") : null;
  let grade;
  let detailTimer;
  let detailFrame = null;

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
    if (loadedFlags[targetIdx]) return targetIdx;
    for (let offset = 1; offset < frameCount; offset += 1) {
      if (targetIdx - offset >= 0 && loadedFlags[targetIdx - offset]) {
        return targetIdx - offset;
      }
      if (targetIdx + offset < frameCount && loadedFlags[targetIdx + offset]) {
        return targetIdx + offset;
      }
    }
    return -1;
  };

  const drawFrame = (idx) => {
    if (!ctx || !heroCanvasEl) return;
    const detailed = detailFrame?.idx === idx;
    const loadedIdx = detailed ? idx : findNearestLoaded(clamp(idx, 0, frameCount - 1));
    const img = detailed ? detailFrame.img : images[loadedIdx];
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

    // Keep native pixels untouched. Only the opening shot gets the ocean grade.
    let source = img;
    const opening = loadedIdx === 0;
    if (opening || scale > 1) {
      if (grade === undefined) grade = createExteriorGrade();
      if (grade) source = grade.render(img, opening);
    }
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(source, dx, dy, dw, dh);
  };

  resizeCanvas();

  // Keep scrolling lightweight. Only fetch a single 4K still when the
  // canvas would otherwise enlarge the 1080p frame after scrolling stops.
  const scheduleDetail = (idx) => {
    clearTimeout(detailTimer);
    if (!detailFramePath || idx <= 0 || !heroCanvasEl || detailFrame?.idx === idx) return;
    if (heroCanvasEl.width <= 1920 && heroCanvasEl.height <= 1080) return;
    detailTimer = setTimeout(() => {
      const img = new window.Image();
      img.decoding = "async";
      img.onload = () => {
        if (isDisposed || currentFrameIndex !== idx) return;
        detailFrame = { idx, img };
        drawFrame(idx);
      };
      img.src = detailFramePath(idx + 1);
    }, 120);
  };

  // Keep sparse previews for fast jumps and fetch nearby frames on demand.
  const previews = new Set([0, 1, frameCount - 1]);
  for (let i = 1; i < 18; i++) previews.add(Math.round(i * (frameCount - 1) / 18));
  const pending = new Set();
  const failed = new Set();
  const started = performance.now();
  const minimum = reduceMotion ? 0 : 2300;
  let releaseTimer;
  let bootDone = false;
  const finishBoot = () => {
    if (bootDone || isDisposed) return;
    bootDone = true;
    releaseTimer = setTimeout(() => onFramesReady?.(), Math.max(0, minimum - (performance.now() - started)));
  };
  const fallbackTimer = setTimeout(finishBoot, 2000);

  let queue = [];
  const pumpFrames = () => {
    while (queue.length && pending.size < 6) {
      const idx = queue.shift();
      if (loadedFlags[idx] || pending.has(idx) || failed.has(idx)) continue;
      pending.add(idx);
      const img = new window.Image();
      img.decoding = "async";
      const settle = (ok) => {
        if (isDisposed) return;
        pending.delete(idx);
        const target = Math.max(0, currentFrameIndex);
        if (ok) {
          images[idx] = img;
          loadedFlags[idx] = true;
          if (findNearestLoaded(target) === idx) drawFrame(target);
        } else {
          failed.add(idx);
        }
        if (idx === 0) finishBoot();
        pumpFrames();
      };
      img.onload = () => settle(true);
      img.onerror = () => settle(false);
      img.src = framePath(idx + 1);
    }
  };

  const requestFrames = (idx, direction) => {
    queue = [idx];
    for (let offset = 1; offset <= 10; offset++) {
      const next = idx + direction * offset;
      if (next >= 0 && next < frameCount) queue.push(next);
      if (offset <= 2) {
        const behind = idx - direction * offset;
        if (behind >= 0 && behind < frameCount) queue.push(behind);
      }
    }
    queue.push(...previews);
    pumpFrames();
  };
  queue = [...previews];
  pumpFrames();

  const applyHero = (p) => {
    const frameIdx = Math.round(p * (frameCount - 1));
    if (frameIdx !== currentFrameIndex) {
      const direction = frameIdx > currentFrameIndex ? 1 : -1;
      currentFrameIndex = frameIdx;
      requestFrames(frameIdx, direction);
      scheduleDetail(frameIdx);
      drawFrame(frameIdx);
    }

    const SPECS_START = 0.06;
    const SPECS_END = 1 - 72 / 289; // Keep the reference timeline independent of export length.
    const SPECS_WINDOW = (SPECS_END - SPECS_START) / Math.max(specs.length, 1);
    const FEATURE_FADE_START = SPECS_START + SPECS_WINDOW;
    const FEATURE_FADE_END = FEATURE_FADE_START + 0.05;

    if (featureStripEl) {
      const ft = (p - FEATURE_FADE_START) / (FEATURE_FADE_END - FEATURE_FADE_START);
      featureStripEl.inert = ft >= 1;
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

  const lines = Array.from(root.querySelectorAll(".lp-journey__line"));
  const reel = root.querySelector(".lp-reel");
  const itemCount = root.querySelectorAll(".lp-reel-item__body").length;
  const titles = Array.from(mosaicCaptionEl.children, (el) => ({
    el, words: Array.from(el.children),
  }));
  const controls = root.querySelector(".lp-mosaic-controls");
  const ease = (v) => {
    const t = clamp(v);
    return t < 0.5 ? 4 * t ** 3 : 1 - 4 * (1 - t) ** 3;
  };

  // Measure each beat in viewport heights so adding a card preserves the pace.
  let line, blur, item, exit, textEnd, reelStart, reelEnd, duration;
  let brandSpan, outroSpan, brandDuration;
  const measureJourney = () => {
    const phone = window.matchMedia("(max-width: 720px)").matches;
    [line, blur, item, exit] = phone ? [46, 38, 90, 210] : [70, 55, 60, 330];
    brandSpan = phone ? 70 : 100;
    outroSpan = phone ? 130 : 190;
    brandDuration = anchorCount * brandSpan + outroSpan + (phone ? 60 : 80);
    anchorScrollEl.style.height = (100 + brandDuration) + "vh";
    textEnd = line * lines.length;
    reelStart = textEnd + blur;
    reelEnd = reelStart + item * itemCount;
    duration = reelEnd + exit;
    journeyScrollEl.style.height = (100 + duration) + "vh";
  };
  measureJourney();

  let selectedItem = null;
  let selectionTimer;
  const releaseSelection = () => {
    clearTimeout(selectionTimer);
    selectedItem = null;
  };
  const interruptEvents = ["wheel", "touchstart", "keydown", "mousedown"];
  interruptEvents.forEach(event => window.addEventListener(event, releaseSelection, { passive: true }));
  const seek = (beat, track = journeyScrollEl, total = duration) => {
    const start = track.getBoundingClientRect().top + window.scrollY;
    const travel = track.offsetHeight - window.innerHeight;
    window.scrollTo({ top: start + travel * beat / total, behavior: reduceMotion ? "instant" : "smooth" });
  };
  if (journeyControls) {
    journeyControls.current = {
      brand: (i) => seek((i + 0.5) * brandSpan, anchorScrollEl, brandDuration),
      select: (i) => {
        releaseSelection();
        lastReel = selectedItem = i;
        selectionTimer = setTimeout(releaseSelection, 2500);
        seek(reelStart + (i + 0.5) * item);
      },
      view: (overview) => seek(reelEnd + exit * (overview ? 0.985 : 0.16)),
    };
  }

  const show = (el, amount, lift) => {
    el.style.opacity = String(amount);
    el.style.transform = reduceMotion ? "none" : "translateY(" + (1 - amount) * lift + "px)";
  };

  const tiles = Array.from(mosaicGridEl.querySelectorAll("video"));
  const clips = Array.from(reel.querySelectorAll(".lp-reel-item__body"), el => el.querySelector("video"));
  let tilesRunning = false;
  let activeClip = null;
  const play = (video) => video.play().catch(() => {}); // Poster stays visible if playback is blocked.
  const applyJourney = (p) => {
    const beat = p * duration;
    lines.forEach((el, index) => {
      const local = beat / line - index;
      show(el, ease(Math.min(local, 1 - local) / 0.22), 28);
    });

    const entry = clamp((beat - textEnd) / blur);
    const end = clamp((beat - reelEnd) / exit);
    const focus = 1 - ease(end / 0.16);
    const softness = reduceMotion ? 0 : ease(entry) * focus;
    journeyVideoEl.style.filter = softness ? "blur(" + softness * 26 + "px) saturate(1.05)" : "none";
    journeyVideoEl.style.transform = "scale(" + (1 + softness * 0.12) + ")";

    const visibility = ease(2 * entry * focus - 1);
    show(reel, visibility, 34);
    reel.inert = visibility < 0.6;
    const index = clamp(Math.floor((beat - reelStart) / item), 0, itemCount - 1);
    if (selectedItem === index) releaseSelection();
    const clip = !reduceMotion && visibility > 0 ? clips[selectedItem ?? index] : null;
    if (clip !== activeClip) {
      activeClip?.pause();
      if (clip) play(clip);
      activeClip = clip;
    }
    const nearMosaic = !reduceMotion && beat >= reelEnd - item && p < 1;
    if (nearMosaic !== tilesRunning) {
      tilesRunning = nearMosaic;
      tiles.forEach(video => nearMosaic ? play(video) : video.pause());
    }
    if (selectedItem === null && index !== lastReel) {
      lastReel = index;
      onReelIndexChange?.(index);
    }

    // The six outer tiles and the live center video share one camera scale.
    // Finish before the overview button's scroll target and hold the full grid.
    const zoom = reduceMotion ? Number(end > 0.55) : ease(clamp((end - 0.1) / 0.85));
    // The staggered rows span three stage widths and three stage heights.
    const scale = 1 - zoom + zoom / 3;
    journeyStageEl.style.transform = "scale(" + scale + ")";
    mosaicGridEl.style.transform = "scale(" + scale + ")";
    mosaicGridEl.style.visibility = zoom ? "visible" : "hidden";
    journeyStageEl.classList.toggle("is-mosaic", zoom > 0.01);
    const inset = 6 * zoom / scale;
    const tileClip = (gap) => "inset(" + gap + "px round " + 3 * gap + "px)";
    journeyStageEl.style.clipPath = tileClip(inset);
    mosaicGridEl.style.setProperty("--tile-clip", tileClip(inset));
    mosaicCaptionEl.style.transform = "scale(" + (1 - 0.32 * zoom) + ")";
    titles.forEach(({ el, words }, i) => {
      const progress = i === 0 ? clamp((end - 0.04) / 0.26) : clamp((end - 0.58) / 0.32);
      el.style.opacity = String(i === 0 ? 1 - clamp((end - 0.44) / 0.08) : 1);
      words.forEach((word, n) => {
        const step = reduceMotion ? progress : clamp((progress * (words.length + 3) - n) / 3);
        show(word, easeOutCubic(step), 26);
      });
    });
    const toggle = easeOutCubic(clamp((end - 0.06) / 0.1));
    controls.inert = toggle <= 0.6;
    controls.style.opacity = String(toggle);
    controls.classList.toggle("is-overview", zoom >= 0.5);
  };

  const brandStage = root.querySelector(".lp-anchor__stage");
  const events = root.querySelector(".lp-events");
  const eventItems = events ? Array.from(events.querySelectorAll(".lp-events__heading, .lp-events__card")) : [];
  const contact = root.querySelector(".lp-closing");
  const scrim = contact.querySelector(".lp-closing__scrim");
  const contactItems = Array.from(root.querySelector(".lp-closing__copy").children);
  const applyAnchor = (p) => {
    const beat = p * brandDuration;
    const idx = Math.min(anchorCount - 1, Math.floor(beat / brandSpan));
    if (idx !== lastAnchor) {
      lastAnchor = idx;
      onAnchorIndexChange?.(idx);
    }
    const t = clamp((beat - anchorCount * brandSpan) / outroSpan);
    const shrink = ease(t / 0.62);
    const grow = easeOutCubic(clamp((t - 0.05) / 0.85));
    const scale = 0.3 + 0.7 * grow;
    if (events) {
      const eventIn = easeOutCubic(clamp((t - 0.02) / 0.2));
      const eventOut = 1 - ease(clamp((t - 0.48) / 0.16));
      const eventVisibility = eventIn * eventOut;
      events.style.opacity = String(eventVisibility);
      events.style.transform = reduceMotion ? "none" : "translateY(" + ((1 - eventIn) * 36) + "px)";
      events.inert = eventVisibility < 0.6;
      eventItems.forEach((el, i) => {
        const itemIn = easeOutCubic(clamp((t - 0.04 - i * 0.035) / 0.2));
        el.style.opacity = String(itemIn * eventOut);
        el.style.transform = reduceMotion ? "none" : "translateY(" + ((1 - itemIn) * 22) + "px)";
      });
    }
    brandStage.style.opacity = String(1 - ease((t - 0.2) / 0.45));
    brandStage.style.transform = reduceMotion ? "none" : "translateY(" + (-64 * shrink) + "%) scale(" + (1 - 0.2 * shrink) + ")";
    brandStage.inert = t > 0.45;
    contact.style.opacity = String(reduceMotion ? ease((t - 0.3) / 0.35) : clamp(t / 0.16));
    contact.style.transform = reduceMotion ? "none" : "translateY(" + (78 * (1 - grow)) + "%) scale(" + scale + ")";
    contact.style.borderRadius = (26 * clamp((1 - grow) / 0.12) / scale) + "px";
    scrim.style.opacity = String(clamp((t - 0.3) / 0.35));
    contact.inert = t < 0.9;
    contact.classList.toggle("is-open", !contact.inert);
    contactItems.forEach((el, i) => show(el, easeOutCubic(clamp((t - 0.52 - i * 0.06) / 0.24)), 26));
  };

  const tick = (time) => {
    const dHero = targetHero - smoothHero;
    const dAnchor = targetAnchor - smoothAnchor;
    const dJourney = targetJourney - smoothJourney;

    const frames = lastTick === null ? 1 : Math.min(4, (time - lastTick) * 0.06);
    lastTick = time;
    smoothHero += dHero * (reduceMotion ? 1 : 1 - 0.88 ** frames);
    smoothJourney += dJourney * (reduceMotion ? 1 : 1 - 0.965 ** frames);

    smoothAnchor += dAnchor * (reduceMotion ? 1 : 1 - 0.9 ** frames);
    if (dHero) applyHero(smoothHero);
    if (dJourney) applyJourney(smoothJourney);
    if (dAnchor) applyAnchor(smoothAnchor);

    if (!reduceMotion && Math.max(Math.abs(dHero), Math.abs(dJourney), Math.abs(dAnchor)) > 0.0002) {
      rafId = requestAnimationFrame(tick);
    } else {
      smoothHero = targetHero;
      smoothJourney = targetJourney;
      smoothAnchor = targetAnchor;
      applyAnchor(smoothAnchor);
      applyHero(smoothHero);
      applyJourney(smoothJourney);
      rafId = null;
      lastTick = null;
    }
  };

  const onScroll = () => {
    targetAnchor = getProgress(anchorScrollEl);
    targetHero = getProgress(heroScrollEl);
    targetJourney = getProgress(journeyScrollEl);
    if (rafId === null) {
      rafId = requestAnimationFrame(tick);
    }
  };

  const onResize = () => {
    measureJourney();
    resizeCanvas();
    drawFrame(Math.max(0, currentFrameIndex));
    scheduleDetail(currentFrameIndex);
    onScroll();
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize, { passive: true });
  onScroll();
  smoothHero = targetHero;
  smoothJourney = targetJourney;
  smoothAnchor = targetAnchor;

  return () => {
    isDisposed = true;
    grade?.dispose();
    releaseSelection();
    interruptEvents.forEach(event => window.removeEventListener(event, releaseSelection));
    if (journeyControls) journeyControls.current = null;
    clearTimeout(fallbackTimer);
    clearTimeout(detailTimer);
    clearTimeout(releaseTimer);
    activeClip?.pause();
    tiles.forEach(video => video.pause());
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    if (rafId !== null) cancelAnimationFrame(rafId);
  };
}
