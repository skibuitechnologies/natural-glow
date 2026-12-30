import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight, Activity, SkipForward } from 'lucide-react';
import { AnimationScene, AnimationSequence, ServiceItem } from '../types/salon';
import { formatINR, withBase } from '../services/api';

gsap.registerPlugin(ScrollTrigger);

interface FlatFrame {
  url: string;
  seqId: string;
  localIndex: number;
  isCutBefore: boolean;
  aspect: number;
  scene: AnimationScene | null;
}

interface DecodedEntry {
  source: ImageBitmap | HTMLImageElement;
  width: number;
  height: number;
}

interface DiagnosticsState {
  currentFrame: number;
  targetFrame: number;
  interpolatedFrame: number;
  totalFrames: number;
  progress: number;
  fps: number;
  loadedCount: number;
  cacheSize: number;
  failedCount: number;
  sceneName: string;
  canvasSize: string;
  dpr: number;
  blending: boolean;
}

interface Props {
  sequences: AnimationSequence[];
  services: ServiceItem[];
  heroTitle: string;
  heroSubtitle: string;
  whatsappUrl: string;
  onSkip: () => void;
  enableSubframeBlending?: boolean;
}

interface SceneTheme {
  accent: string;       // Vibrant line / dot / italic highlight
  ctaBg: string;        // Primary pill background
  ctaText: string;      // Guaranteed high-contrast text on ctaBg
  headline: string;     // Primary title color harmonized to scene lighting
  body: string;         // Supporting description color
  eyebrow: string;      // High-contrast eyebrow color
  isDarkBg?: boolean;   // Switches feather halo from white to dark
}

// Luxury high-contrast palettes tuned to each 3D salon room (WCAG crisp on bright backgrounds)
const SCENE_THEMES: Record<string, SceneTheme> = {
  'chair-arrival': {
    accent: '#9A6F0A', // Burnished Luxury Gold
    ctaBg: '#111111',
    ctaText: '#F5E1A4',
    headline: '#111111',
    body: '#262626',
    eyebrow: '#8A6208',
  },
  'master-intro': {
    accent: '#BE123C', // Deep Crimson Rose
    ctaBg: '#BE123C',
    ctaText: '#FFFFFF',
    headline: '#111111',
    body: '#262626',
    eyebrow: '#9F1239',
  },
  'messy-arrival': {
    accent: '#0F766E', // Rich Emerald Teal
    ctaBg: '#111111',
    ctaText: '#FFFFFF',
    headline: '#111111',
    body: '#262626',
    eyebrow: '#0F766E',
  },
  'haircut-prep': {
    accent: '#9A6F0A', // Burnished Gold
    ctaBg: '#111111',
    ctaText: '#F5E1A4',
    headline: '#111111',
    body: '#1F2937',
    eyebrow: '#8A6208',
  },
  'haircut-transform': {
    accent: '#9D174D', // Royal Berry Pink
    ctaBg: '#9D174D',
    ctaText: '#FFFFFF',
    headline: '#111111',
    body: '#262626',
    eyebrow: '#831843',
  },
  'beard-grooming': {
    accent: '#9A3412', // Warm Copper Espresso
    ctaBg: '#111111',
    ctaText: '#FDE68A',
    headline: '#111111',
    body: '#2B1F17',
    eyebrow: '#9A3412',
  },
  'golden-reveal': {
    accent: '#9A6F0A', // Radiant Burnished Gold
    ctaBg: '#9A6F0A',
    ctaText: '#FFFFFF',
    headline: '#111111',
    body: '#222222',
    eyebrow: '#785607',
  },
  'skincare-lounge': {
    accent: '#6D28D9', // Royal Amethyst
    ctaBg: '#5B21B6',
    ctaText: '#FFFFFF',
    headline: '#1E0A3C',
    body: '#311A54',
    eyebrow: '#6D28D9',
  },
  'mask-application': {
    accent: '#BE185D', // Deep Magenta Berry
    ctaBg: '#9D174D',
    ctaText: '#FFFFFF',
    headline: '#1E0A3C',
    body: '#311A54',
    eyebrow: '#9D174D',
  },
  'cucumber-relax': {
    accent: '#15803D', // Botanical Deep Green
    ctaBg: '#14532D',
    ctaText: '#FFFFFF',
    headline: '#0F1F14',
    body: '#233829',
    eyebrow: '#166534',
  },
  'radiant-glow': {
    accent: '#9D174D', // Royal Berry
    ctaBg: '#9D174D',
    ctaText: '#FFFFFF',
    headline: '#1A0B24',
    body: '#331A3D',
    eyebrow: '#831843',
  },
  'hair-wash-transition': {
    accent: '#0E7490', // Deep Salon Cyan-Teal
    ctaBg: '#0E7490',
    ctaText: '#FFFFFF',
    headline: '#081826',
    body: '#163044',
    eyebrow: '#0E7490',
  },
};

const DEFAULT_THEME: SceneTheme = SCENE_THEMES['chair-arrival'];

function splitEditorialHeadline(text: string): { lead: string; accent: string } {
  const words = text.trim().split(/\s+/);
  if (words.length <= 2) {
    return { lead: words.slice(0, 1).join(' '), accent: words.slice(1).join(' ') };
  }
  const splitAt = Math.max(1, words.length - 2);
  return {
    lead: words.slice(0, splitAt).join(' '),
    accent: words.slice(splitAt).join(' '),
  };
}

const IS_DEV = import.meta.env.DEV;
const DAMPING_LAMBDA = 16; // Snappy, crisp frame-rate-independent damping
const MAX_CONCURRENT_LOADS = 4; // Keep mobile CPU & network responsive on first load
const START_FRAME_OFFSET = 24; // Start from frame_0025.webp (1-based frame 025)
const INSTANT_POSTER_URL = withBase('animations/first/frame_0025.webp');

export const CinematicScrollCanvas: React.FC<Props> = ({
  sequences,
  services,
  heroTitle,
  heroSubtitle,
  whatsappUrl,
  onSkip,
  enableSubframeBlending = false, // Disabled by default to prevent double-image ghosting
}) => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const canvasBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const textParallaxRef = useRef<HTMLDivElement | null>(null);

  // Mutable animation & caching refs (ZERO React state updates per frame)
  const cacheRef = useRef<Map<number, DecodedEntry>>(new Map());
  const loadingRef = useRef<Set<number>>(new Set());
  const failedRef = useRef<Set<number>>(new Set());
  const lastDrawnKeyRef = useRef<string>('');
  const lastValidEntryRef = useRef<DecodedEntry | null>(null);
  const targetFrameRef = useRef<number>(0);
  const displayFrameRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const scrollDirRef = useRef<number>(1);
  const canvasMetricsRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 1 });
  const blendingRef = useRef<boolean>(enableSubframeBlending);
  const activeSceneIdRef = useRef<string>('');
  const fpsSamplesRef = useRef<number[]>([]);
  const diagElRef = useRef<HTMLDivElement | null>(null);

  const [activeScene, setActiveScene] = useState<AnimationScene | null>(null);
  const [posterReady, setPosterReady] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [blendingEnabled, setBlendingEnabled] = useState(enableSubframeBlending);
  const [showDiag, setShowDiag] = useState(false);
  const [diagSnap, setDiagSnap] = useState<DiagnosticsState | null>(null);

  blendingRef.current = blendingEnabled;

  // Flatten all active sequences into a single continuous global timeline
  const timeline = useMemo<FlatFrame[]>(() => {
    const out: FlatFrame[] = [];
    const desktopSeqs = sequences.filter((s) => !s.isMobileVariant);
    const chosen = desktopSeqs.length ? desktopSeqs : sequences;

    chosen.forEach((seq, seqOrder) => {
      const cutSet = new Set<number>(seq.hardCutFrames ?? []);
      const startIdx = seqOrder === 0 ? Math.min(START_FRAME_OFFSET, Math.max(0, seq.frames.length - 1)) : 0;
      seq.frames.forEach((fname, idx) => {
        if (idx < startIdx) return;
        const scene =
          seq.scenes.find((sc) => idx >= sc.startFrame && idx <= sc.endFrame) ??
          seq.scenes[0] ??
          null;
        // Mark sequence boundaries (except frame 0) and detected hard cuts so blending never ghosts
        const isCutBefore = (seqOrder > 0 && idx === 0) || cutSet.has(idx);
        out.push({
          url: withBase(`${seq.assetPath}/${fname}`),
          seqId: seq.id,
          localIndex: idx,
          isCutBefore,
          aspect: seq.aspectRatio || 16 / 9,
          scene,
        });
      });
    });
    return out;
  }, [sequences]);

  const totalFrames = timeline.length;
  const firstPoster = timeline[0]?.url || INSTANT_POSTER_URL;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Adaptive bounded decoded-frame cache size (lighter on mobile for instant responsiveness)
  const getMaxCacheSize = () => {
    const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
    if (window.innerWidth < 768 || mem <= 2) return 72;
    return 180;
  };

  const evictIfNeeded = (anchor: number) => {
    const cache = cacheRef.current;
    const max = getMaxCacheSize();
    while (cache.size >= max) {
      let farthestKey = -1;
      let maxDist = -1;
      for (const k of cache.keys()) {
        if (k === 0) continue; // Pin poster frame
        const dist = Math.abs(k - anchor);
        if (dist > maxDist) {
          maxDist = dist;
          farthestKey = k;
        }
      }
      if (farthestKey === -1) break;
      const entry = cache.get(farthestKey);
      if (entry && 'close' in entry.source) {
        entry.source.close();
      }
      cache.delete(farthestKey);
    }
  };

  // Pre-decode frame into ImageBitmap (off main thread when supported) or decoded HTMLImageElement
  const loadFrame = async (idx: number) => {
    if (idx < 0 || idx >= totalFrames) return;
    if (cacheRef.current.has(idx) || loadingRef.current.has(idx) || failedRef.current.has(idx)) return;

    loadingRef.current.add(idx);
    try {
      const img = new Image();
      img.decoding = 'async';
      img.src = timeline[idx].url;
      await img.decode();

      let entry: DecodedEntry;
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(img);
        entry = { source: bitmap, width: bitmap.width, height: bitmap.height };
      } else {
        entry = { source: img, width: img.naturalWidth, height: img.naturalHeight };
      }

      evictIfNeeded(Math.round(targetFrameRef.current));
      cacheRef.current.set(idx, entry);
      if (idx === 0) {
        lastValidEntryRef.current = entry;
        setPosterReady(true);
      }
    } catch {
      failedRef.current.add(idx);
    } finally {
      loadingRef.current.delete(idx);
    }
  };

  // Prioritized lightweight window loader:
  // 1) Target frame + immediate neighborhood first (fast mobile first paint)
  // 2) Short lookahead in scroll direction (never floods network with all 720 frames on boot)
  const pumpPreloadQueue = (center: number) => {
    if (totalFrames === 0 || loadingRef.current.size >= MAX_CONCURRENT_LOADS) return;
    const dir = scrollDirRef.current >= 0 ? 1 : -1;
    const priorities: number[] = [center];

    const ahead = window.innerWidth < 768 ? 20 : 32;
    const behind = window.innerWidth < 768 ? 8 : 14;
    for (let d = 1; d <= ahead; d++) {
      priorities.push(center + d * dir);
      if (d <= behind) priorities.push(center - d * dir);
    }

    for (const idx of priorities) {
      if (loadingRef.current.size >= MAX_CONCURRENT_LOADS) break;
      if (idx < 0 || idx >= totalFrames) continue;
      if (cacheRef.current.has(idx) || loadingRef.current.has(idx) || failedRef.current.has(idx)) continue;
      void loadFrame(idx);
    }
  };

  const getNearestDecoded = (index: number): DecodedEntry | null => {
    const exact = cacheRef.current.get(index);
    if (exact) return exact;
    for (let d = 1; d <= 45; d++) {
      const prev = cacheRef.current.get(index - d);
      if (prev) return prev;
      const next = cacheRef.current.get(index + d);
      if (next) return next;
    }
    return lastValidEntryRef.current;
  };

  // Crisp edge-to-edge full-screen COVER fit with NO blur.
  // Vertical focal bias (0.22) keeps faces and heads visible while filling the entire screen.
  const drawFrameLayer = (
    ctx: CanvasRenderingContext2D,
    entry: DecodedEntry,
    cssW: number,
    cssH: number,
    alpha = 1
  ) => {
    const coverScale = Math.max(cssW / entry.width, cssH / entry.height);
    const drawW = entry.width * coverScale;
    const drawH = entry.height * coverScale;
    const offsetX = (cssW - drawW) / 2;
    const offsetY = (cssH - drawH) * 0.22;
    ctx.globalAlpha = alpha;
    ctx.drawImage(entry.source as CanvasImageSource, offsetX, offsetY, drawW, drawH);
  };

  const renderCanvas = (displayFrame: number, force = false) => {
    const canvas = canvasRef.current;
    if (!canvas || totalFrames === 0) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const { w: cssW, h: cssH, dpr } = canvasMetricsRef.current;
    if (cssW === 0 || cssH === 0) return;

    const lowIdx = Math.min(totalFrames - 1, Math.max(0, Math.floor(displayFrame)));
    const highIdx = Math.min(totalFrames - 1, Math.max(0, Math.ceil(displayFrame)));
    const frac = displayFrame - lowIdx;

    const canBlend =
      blendingRef.current &&
      lowIdx !== highIdx &&
      frac > 0.02 &&
      frac < 0.98 &&
      !timeline[highIdx]?.isCutBefore &&
      cacheRef.current.has(lowIdx) &&
      cacheRef.current.has(highIdx);

    const drawKey = canBlend ? `${lowIdx}:${highIdx}:${frac.toFixed(2)}` : `${lowIdx}`;
    if (!force && drawKey === lastDrawnKeyRef.current) return;

    const primary = canBlend ? cacheRef.current.get(lowIdx)! : getNearestDecoded(Math.round(displayFrame));
    if (!primary) return;

    lastValidEntryRef.current = primary;
    lastDrawnKeyRef.current = drawKey;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = '#F8F7F4';
    ctx.fillRect(0, 0, cssW, cssH);

    drawFrameLayer(ctx, primary, cssW, cssH, 1);
    if (canBlend) {
      const upper = cacheRef.current.get(highIdx)!;
      drawFrameLayer(ctx, upper, cssW, cssH, frac);
    }
    ctx.globalAlpha = 1;
  };

  // Efficient ResizeObserver for canvas (never resizes inside scroll events)
  useEffect(() => {
    const box = canvasBoxRef.current;
    const canvas = canvasRef.current;
    if (!box || !canvas) return;

    const syncSize = () => {
      const rect = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2);
      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      canvasMetricsRef.current = { w, h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      renderCanvas(displayFrameRef.current, true);
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(box);
    return () => ro.disconnect();
  }, [totalFrames]);

  // Continuous requestAnimationFrame loop: exponential damping + preload pump + dev diagnostics
  useEffect(() => {
    if (totalFrames === 0) return;

    const firstScene = timeline[0]?.scene ?? null;
    activeSceneIdRef.current = firstScene?.id ?? '';
    setActiveScene(firstScene);
    void loadFrame(0);
    pumpPreloadQueue(0);

    let rafId = 0;
    let lastTime = performance.now();
    let lastDiagUpdate = 0;
    let running = true;

    const onVisibility = () => {
      running = !document.hidden;
      if (running) {
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    const tick = (now: number) => {
      if (!running) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Measure actual FPS
      if (dt > 0) {
        const samples = fpsSamplesRef.current;
        samples.push(1 / dt);
        if (samples.length > 24) samples.shift();
      }

      const target = targetFrameRef.current;
      let current = displayFrameRef.current;

      if (reducedMotion) {
        current = target;
      } else {
        const diff = target - current;
        if (Math.abs(diff) < 0.002) {
          current = target;
        } else {
          const damping = 1 - Math.exp(-DAMPING_LAMBDA * dt);
          current += diff * damping;
        }
      }
      displayFrameRef.current = current;

      renderCanvas(current, false);
      pumpPreloadQueue(Math.round(target));

      // Throttled scene overlay update + continuous subtle scroll-linked parallax drift
      const sceneIdx = Math.min(totalFrames - 1, Math.max(0, Math.round(current)));
      const nextScene = timeline[sceneIdx]?.scene ?? null;
      if (textParallaxRef.current && nextScene) {
        const span = Math.max(1, nextScene.endFrame - nextScene.startFrame);
        const localP = Math.min(1, Math.max(0, (timeline[sceneIdx].localIndex - nextScene.startFrame) / span));
        // Gentle opposing vertical float so typography feels physically alive as you scroll
        const yOffset = (0.5 - localP) * 18;
        textParallaxRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0)`;
      }
      if (nextScene && nextScene.id !== activeSceneIdRef.current) {
        activeSceneIdRef.current = nextScene.id;
        setActiveScene(nextScene);
      }

      // Dev-only diagnostics refresh (~4 Hz)
      if (IS_DEV && showDiag && now - lastDiagUpdate > 250) {
        lastDiagUpdate = now;
        const samples = fpsSamplesRef.current;
        const avgFps = samples.length ? Math.round(samples.reduce((a, b) => a + b, 0) / samples.length) : 0;
        const { w, h, dpr } = canvasMetricsRef.current;
        setDiagSnap({
          currentFrame: sceneIdx,
          targetFrame: Math.round(target),
          interpolatedFrame: Number(current.toFixed(2)),
          totalFrames,
          progress: Number((progressRef.current * 100).toFixed(1)),
          fps: avgFps,
          loadedCount: cacheRef.current.size,
          cacheSize: getMaxCacheSize(),
          failedCount: failedRef.current.size,
          sceneName: nextScene?.id ?? '—',
          canvasSize: `${w}×${h}`,
          dpr,
          blending: blendingRef.current,
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(rafId);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [totalFrames, reducedMotion, showDiag]);

  // Dispose ImageBitmaps on unmount
  useEffect(() => {
    return () => {
      for (const entry of cacheRef.current.values()) {
        if ('close' in entry.source) entry.source.close();
      }
      cacheRef.current.clear();
    };
  }, []);

  // GSAP ScrollTrigger — scrub:true feeds instantaneous target progress directly to our damped rAF loop
  useEffect(() => {
    if (reducedMotion || totalFrames <= 1 || !sectionRef.current) return;

    let prevTarget = 0;
    const isMobile = window.innerWidth < 768;
    const scrollDistance = isMobile
      ? Math.max(2400, Math.round(totalFrames * 4.5))
      : Math.max(3600, Math.round(totalFrames * 7));

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: `+=${scrollDistance}`,
        pin: true,
        scrub: true, // Single smoothing system: rAF exponential damping owns smoothness
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const p = self.progress;
          progressRef.current = p;
          const nextTarget = p * (totalFrames - 1);
          if (nextTarget !== prevTarget) {
            scrollDirRef.current = nextTarget >= prevTarget ? 1 : -1;
            prevTarget = nextTarget;
          }
          targetFrameRef.current = nextTarget;

          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${p})`;
          }
        },
      });
    }, sectionRef);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reducedMotion, totalFrames]);

  return (
    <section
      ref={sectionRef}
      aria-label="Cinematic 3D Salon Transformation Journey"
      className="relative w-full h-[100svh] min-h-[100svh] bg-ivory flex flex-col justify-between overflow-hidden"
    >
      {/* Top Progress Hairline */}
      <div className="absolute top-0 left-0 right-0 h-[3px] bg-black/5 z-30">
        <div
          ref={progressBarRef}
          className="h-full bg-gradient-to-r from-gold via-gold-champagne to-gold origin-left will-change-transform"
          style={{ transform: 'scaleX(0)' }}
        />
      </div>

      {/* Main Responsive Stage: Full-screen below fixed 64px navbar on BOTH mobile & desktop */}
      <div className="relative flex-1 w-full h-full block pt-16">
        {!posterReady && firstPoster && (
          <img
            src={firstPoster}
            alt="Nature Glow black-and-gold hydraulic salon chair"
            className="absolute inset-x-0 top-16 bottom-0 w-full h-[calc(100%-4rem)] object-cover object-[50%_22%] bg-ivory pointer-events-none"
          />
        )}

        {/* Persistent Full-Screen Canvas on Mobile & Desktop (ambient fill + sharp uncropped contain) */}
        <div
          ref={canvasBoxRef}
          className="absolute inset-x-0 top-16 bottom-0 bg-ivory"
        >
          <canvas
            ref={canvasRef}
            className="w-full h-full block"
            aria-label={activeScene?.title || 'Nature Glow 3D salon transformation'}
          />
        </div>

        {/* Soft borderless bottom gradient scrim ONLY on mobile so text is 100% readable over dark chair/apron */}
        <div
          className="lg:hidden pointer-events-none absolute inset-x-0 bottom-0 h-[56%] z-10"
          style={{
            background:
              'linear-gradient(to top, rgba(255,255,255,0.96) 0%, rgba(255,255,255,0.82) 48%, rgba(255,255,255,0) 100%)',
          }}
        />

        {/* Box-Free Floating Editorial Typography with masked word-reveal + scroll parallax */}
        {(() => {
          const theme = (activeScene?.id && SCENE_THEMES[activeScene.id]) || DEFAULT_THEME;
          const displayHeading =
            activeScene?.id === 'chair-arrival' || !activeScene ? heroTitle : activeScene.title;
          const { lead, accent } = splitEditorialHeadline(displayHeading);
          const leadWords = lead ? lead.split(/\s+/) : [];
          const accentWords = accent ? accent.split(/\s+/) : [];
          const allScenes = sequences.flatMap((s) => s.scenes);
          const sceneNum = Math.max(
            1,
            allScenes.findIndex((s) => s.id === activeScene?.id) + 1
          );
          const sceneTotal = Math.max(1, allScenes.length);
          const isRight = activeScene?.align === 'right';
          const haloClass = theme.isDarkBg ? 'halo-dark' : 'halo-light';

          // Pick live published & verified services matching the current 3D frame scene
          const targetSlug = activeScene?.serviceCategorySlug ?? null;
          let matchedServices = targetSlug
            ? services.filter(
                (s) =>
                  s.category_slug === targetSlug &&
                  s.is_active &&
                  s.is_published &&
                  s.price_verified
              )
            : services.filter((s) => s.is_active && s.is_published && s.is_featured && s.price_verified);

          // If a draft category (e.g. unpublished Men's Grooming) has no published priced items yet,
          // gracefully show Haircuts / Head Massage so the menu on screen is always real & priced.
          if (matchedServices.length === 0) {
            matchedServices = services.filter(
              (s) =>
                (s.category_slug === 'haircut' || s.category_slug === 'head-massage') &&
                s.is_active &&
                s.is_published &&
                s.price_verified
            );
          }
          const visibleMenu = matchedServices.slice(0, 4);

          return (
            <div className="absolute inset-x-0 bottom-16 sm:bottom-20 z-20 px-5 sm:px-10 lg:px-14 pointer-events-none">
              <div
                ref={textParallaxRef}
                className="will-change-transform"
              >
                <div
                  key={activeScene?.id || 'intro'}
                  className={`max-w-7xl mx-auto flex ${isRight ? 'lg:justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-md sm:max-w-lg pointer-events-auto ${
                      isRight ? 'lg:text-right' : 'text-left'
                    }`}
                  >
                    {/* Animated Eyebrow Hairline + Scene Counter */}
                    <div
                      className={`flex items-center gap-3 mb-2.5 ${
                        isRight ? 'lg:justify-end' : 'justify-start'
                      }`}
                    >
                      <span
                        className="rule-expand inline-block w-9 h-[2.5px]"
                        style={{ backgroundColor: theme.accent }}
                      />
                      <span
                        className={`scene-slide-1 text-[11px] sm:text-xs uppercase tracking-[0.26em] font-bold ${haloClass}`}
                        style={{ color: theme.eyebrow }}
                      >
                        {activeScene?.eyebrow || heroSubtitle}
                      </span>
                      <span
                        className={`scene-slide-1 text-[10px] font-mono tracking-widest opacity-60 ${haloClass}`}
                        style={{ color: theme.headline }}
                      >
                        {String(sceneNum).padStart(2, '0')}/{String(sceneTotal).padStart(2, '0')}
                      </span>
                    </div>

                    {/* Masked Per-Word Animated Headline */}
                    <h1
                      className={`font-editorial text-4xl sm:text-6xl lg:text-[64px] font-semibold leading-[1.02] tracking-tight ${haloClass}`}
                      style={{ color: theme.headline }}
                    >
                      <span className="inline">
                        {leadWords.map((w, i) => (
                          <span key={`l-${i}`} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
                            <span
                              className="word-mask-up"
                              style={{ animationDelay: `${i * 0.06}s` }}
                            >
                              {w}
                            </span>
                          </span>
                        ))}
                      </span>
                      {accentWords.length > 0 && (
                        <em className="italic font-medium inline-block" style={{ color: theme.accent }}>
                          {accentWords.map((w, i) => (
                            <span key={`a-${i}`} className="inline-block overflow-hidden align-bottom mr-[0.2em]">
                              <span
                                className="word-mask-up"
                                style={{ animationDelay: `${(leadWords.length + i) * 0.065}s` }}
                              >
                                {w}
                              </span>
                            </span>
                          ))}
                        </em>
                      )}
                    </h1>

                    {/* Live Matching Services Menu (auto-updates from Admin prices) */}
                    {visibleMenu.length > 0 && (
                      <ul
                        className={`scene-slide-2 mt-4 w-full max-w-sm divide-y divide-black/15 border-t border-b border-black/15 ${
                          isRight ? 'lg:ml-auto' : ''
                        }`}
                      >
                        {visibleMenu.map((svc, idx) => (
                          <li
                            key={svc.id}
                            className="scene-slide-2 py-2 flex items-baseline justify-between gap-4 text-sm sm:text-[15px]"
                            style={{ animationDelay: `${0.14 + idx * 0.06}s` }}
                          >
                            <span
                              className={`font-medium text-left truncate ${haloClass}`}
                              style={{ color: theme.headline }}
                            >
                              {svc.name}
                            </span>
                            <span
                              className={`font-bold whitespace-nowrap tabular-nums ${haloClass}`}
                              style={{ color: theme.accent }}
                            >
                              {formatINR(svc.base_price)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* High-Contrast Luxury Pill CTA + Clean Underline Link */}
                    <div
                      className={`scene-slide-3 mt-5 flex flex-wrap items-center gap-4 ${
                        isRight ? 'lg:justify-end' : 'justify-start'
                      }`}
                    >
                      <Link
                        to={activeScene?.ctaHref || '/services'}
                        className="group inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs uppercase tracking-[0.18em] font-bold shadow-lg transition-transform duration-200 hover:scale-105 active:scale-95"
                        style={{ backgroundColor: theme.ctaBg, color: theme.ctaText }}
                      >
                        {activeScene?.ctaLabel || 'Explore Services'}
                        <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
                      </Link>
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noreferrer"
                        className={`inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] font-bold pb-1 border-b-2 transition-opacity hover:opacity-75 ${haloClass}`}
                        style={{ color: theme.headline, borderColor: theme.accent }}
                      >
                        WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Bottom Controls: Clean floating bar harmonized to scene accent */}
      <div className="absolute bottom-0 inset-x-0 z-30 px-4 sm:px-10 pb-4 pt-2 flex items-center justify-between gap-2 text-[10px] sm:text-xs uppercase tracking-[0.18em] text-ink font-semibold">
        <div className="flex items-center gap-1.5 halo-light whitespace-nowrap">
          <ArrowDown className="w-3.5 h-3.5 animate-bounce shrink-0" style={{ color: (activeScene?.id && SCENE_THEMES[activeScene.id]?.eyebrow) || '#659900' }} />
          <span>{reducedMotion ? 'Reduced Motion' : 'Scroll to transform'}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {IS_DEV && (
            <button
              type="button"
              onClick={() => setShowDiag((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-ink/80 text-white hover:bg-ink text-[10px] whitespace-nowrap"
              title="Toggle development animation diagnostics"
            >
              <Activity className="w-3 h-3" />
              Diag
            </button>
          )}
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-ink text-white hover:bg-gold-dark transition-colors whitespace-nowrap"
          >
            <SkipForward className="w-3 h-3" />
            Skip
          </button>
        </div>
      </div>

      {/* Development-Only Animation Diagnostics Panel (disabled in production) */}
      {IS_DEV && showDiag && diagSnap && (
        <div
          ref={diagElRef}
          className="fixed bottom-16 right-4 z-[90] w-72 bg-ink/95 text-white border border-gold/50 p-3.5 font-mono text-[11px] leading-relaxed shadow-xl"
        >
          <div className="flex items-center justify-between border-b border-white/15 pb-1.5 mb-2">
            <span className="text-gold font-semibold">ANIM DIAGNOSTICS (DEV)</span>
            <button
              type="button"
              onClick={() => setBlendingEnabled((b) => !b)}
              className={`px-1.5 py-0.5 text-[10px] border ${
                blendingEnabled ? 'border-gold text-gold' : 'border-white/30 text-white/60'
              }`}
            >
              Blend: {blendingEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-x-2 gap-y-0.5">
            <span className="text-white/55">Source Frame:</span><span>{diagSnap.currentFrame} / {diagSnap.totalFrames - 1}</span>
            <span className="text-white/55">Target Frame:</span><span>{diagSnap.targetFrame}</span>
            <span className="text-white/55">Interpolated:</span><span>{diagSnap.interpolatedFrame}</span>
            <span className="text-white/55">Progress:</span><span>{diagSnap.progress}%</span>
            <span className="text-white/55">Measured FPS:</span><span className="text-gold">{diagSnap.fps}</span>
            <span className="text-white/55">Decoded Cache:</span><span>{diagSnap.loadedCount} / {diagSnap.cacheSize}</span>
            <span className="text-white/55">Failed Loads:</span><span>{diagSnap.failedCount}</span>
            <span className="text-white/55">Scene:</span><span className="truncate">{diagSnap.sceneName}</span>
            <span className="text-white/55">Canvas / DPR:</span><span>{diagSnap.canvasSize} @{diagSnap.dpr}</span>
          </div>
        </div>
      )}
    </section>
  );
};
