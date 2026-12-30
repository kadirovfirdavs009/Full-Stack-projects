import { useEffect, useRef, useState } from 'react';
import type { BuiltInBackgroundId, MotionPreference } from '../types/app';
import { getBackgroundBlob } from '../utils/mediaDb';
import forgeEmbersImg from '../assets/images/forge_embers_bg_1798519935192.jpg';
import cyberHorizonImg from '../assets/images/cyber_horizon_bg_1798519935193.jpg';

export interface BuiltInBackgroundOption {
  id: BuiltInBackgroundId;
  name: string;
  description: string;
  kind: 'animated' | 'artwork';
  previewStyle: string;
  imageUrl?: string;
}

export const BUILT_IN_BACKGROUNDS: BuiltInBackgroundOption[] = [
  {
    id: 'embers',
    name: 'Forge Embers',
    description: 'Rising warm orange sparks over dark obsidian',
    kind: 'animated',
    previewStyle: 'from-[#2a1206] via-[#130c09] to-[#0c0b0a]',
  },
  {
    id: 'matrix',
    name: 'Code Rain',
    description: 'Flowing amber & emerald terminal glyphs',
    kind: 'animated',
    previewStyle: 'from-[#06221a] via-[#0b1512] to-[#090c0a]',
  },
  {
    id: 'aurora',
    name: 'Obsidian Aurora',
    description: 'Slow glowing ember, teal, and violet bands',
    kind: 'animated',
    previewStyle: 'from-[#1a1026] via-[#0d1f22] to-[#0c0b0a]',
  },
  {
    id: 'synthgrid',
    name: 'Cyber Horizon',
    description: 'Animated perspective neon horizon grid',
    kind: 'animated',
    previewStyle: 'from-[#240d21] via-[#1b1224] to-[#0c0b0a]',
  },
  {
    id: 'starfield',
    name: 'Deep Starfield',
    description: 'Drifting cosmic stars with subtle depth parallax',
    kind: 'animated',
    previewStyle: 'from-[#0b132b] via-[#0f111a] to-[#09090b]',
  },
  {
    id: 'artwork-forge',
    name: 'Molten Metal',
    description: 'High-contrast forged steel & ember artwork',
    kind: 'artwork',
    previewStyle: 'from-[#2b1407] to-[#0c0b0a]',
    imageUrl: forgeEmbersImg,
  },
  {
    id: 'artwork-cyber',
    name: 'Neon Skyline',
    description: 'Night metropolis with amber & cyan horizon',
    kind: 'artwork',
    previewStyle: 'from-[#112233] to-[#0c0b0a]',
    imageUrl: cyberHorizonImg,
  },
];

interface EmberBackgroundProps {
  motionPreference: MotionPreference;
  backgroundId: string;
}

function shouldAnimate(pref: MotionPreference): { animate: boolean; reduced: boolean } {
  if (pref === 'off') return { animate: false, reduced: true };
  if (pref === 'full') return { animate: true, reduced: false };
  if (pref === 'reduced') return { animate: true, reduced: true };
  if (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    return { animate: false, reduced: true };
  }
  return { animate: true, reduced: false };
}

const BUILT_IN_SET = new Set<string>(BUILT_IN_BACKGROUNDS.map((b) => b.id));

export function EmberBackground({ motionPreference, backgroundId }: EmberBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [customMedia, setCustomMedia] = useState<{
    url: string;
    kind: 'image' | 'video';
  } | null>(null);

  const activeId = backgroundId || 'embers';
  const isCustom = !BUILT_IN_SET.has(activeId);
  const artworkOption = BUILT_IN_BACKGROUNDS.find(
    (b) => b.id === activeId && b.kind === 'artwork'
  );
  const { animate, reduced } = shouldAnimate(motionPreference);

  // Load custom uploaded background blob from IndexedDB when selected
  useEffect(() => {
    if (!isCustom) {
      setCustomMedia(null);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;

    void getBackgroundBlob(activeId)
      .then((item) => {
        if (cancelled || !item) return;
        objectUrl = URL.createObjectURL(item.blob);
        setCustomMedia({ url: objectUrl, kind: item.kind });
      })
      .catch(() => {
        if (!cancelled) setCustomMedia(null);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [activeId, isCustom]);

  // Canvas-based animated backgrounds
  const useCanvas = !artworkOption && !customMedia;
  const canvasMode = BUILT_IN_SET.has(activeId) ? activeId : 'embers';

  useEffect(() => {
    if (!useCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let paused = document.hidden;

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Embers data
    const emberCount = reduced ? 18 : Math.min(50, Math.max(24, Math.floor(width / 32)));
    const embers = Array.from({ length: emberCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vy: (reduced ? 0.14 : 0.28) + Math.random() * (reduced ? 0.2 : 0.45),
      vx: (Math.random() - 0.5) * 0.24,
      radius: 1.0 + Math.random() * 2.2,
      alpha: 0.16 + Math.random() * 0.44,
      phase: Math.random() * Math.PI * 2,
      hue: 20 + Math.random() * 20,
    }));

    // Matrix code rain data
    const chars = '01{}[]<>/=+-*;:#$';
    const colWidth = 22;
    const cols = Math.max(12, Math.floor(width / colWidth));
    const drops = Array.from({ length: cols }, () => ({
      y: Math.random() * height,
      speed: (reduced ? 0.7 : 1.6) + Math.random() * (reduced ? 0.9 : 2.2),
      charIdx: Math.floor(Math.random() * chars.length),
    }));

    // Starfield data
    const starCount = reduced ? 48 : Math.min(120, Math.max(60, Math.floor(width / 14)));
    const stars = Array.from({ length: starCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.3 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
    }));

    const drawEmbers = (time: number, move: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const grad = ctx.createRadialGradient(
        width * 0.5,
        height * 1.08,
        20,
        width * 0.5,
        height * 0.96,
        Math.max(width, height) * 0.72
      );
      grad.addColorStop(0, 'rgba(249, 115, 22, 0.15)');
      grad.addColorStop(0.42, 'rgba(234, 88, 12, 0.05)');
      grad.addColorStop(1, 'rgba(12, 11, 10, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      for (const e of embers) {
        if (move) {
          e.y -= e.vy;
          e.x += e.vx + Math.sin(time * 0.0007 + e.phase) * 0.2;
          if (e.y < -12) {
            e.y = height + 10 + Math.random() * 40;
            e.x = Math.random() * width;
          }
          if (e.x < -12) e.x = width + 10;
          if (e.x > width + 12) e.x = -10;
        }
        const fadeTop = Math.min(1, Math.max(0, e.y / (height * 0.55)));
        const twinkle = move ? 0.78 + Math.sin(time * 0.002 + e.phase) * 0.22 : 0.85;
        const a = e.alpha * fadeTop * twinkle;
        const glow = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.radius * 3.8);
        glow.addColorStop(0, `hsla(${e.hue}, 96%, 64%, ${a})`);
        glow.addColorStop(0.45, `hsla(${e.hue}, 92%, 52%, ${a * 0.35})`);
        glow.addColorStop(1, `hsla(${e.hue}, 92%, 52%, 0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.radius * 3.8, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const drawMatrix = (time: number, move: boolean) => {
      ctx.fillStyle = 'rgba(12, 11, 10, 0.14)';
      ctx.fillRect(0, 0, width, height);
      ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
      for (let i = 0; i < drops.length; i++) {
        const d = drops[i];
        const x = i * colWidth + 6;
        const glyph = chars[(d.charIdx + Math.floor(time * 0.004)) % chars.length];
        const isAmber = i % 5 === 0;
        ctx.fillStyle = isAmber ? 'rgba(249, 115, 22, 0.34)' : 'rgba(52, 211, 153, 0.22)';
        ctx.fillText(glyph, x, d.y);
        if (move) {
          d.y += d.speed;
          if (d.y > height + 30 && Math.random() > 0.96) {
            d.y = -20 - Math.random() * 140;
          }
        }
      }
    };

    const drawAurora = (time: number) => {
      ctx.clearRect(0, 0, width, height);
      const t = time * 0.00025;
      const bands = [
        { cx: 0.28 + Math.sin(t) * 0.12, cy: 0.22 + Math.cos(t * 0.8) * 0.08, r: 0.55, color: 'rgba(249, 115, 22, 0.14)' },
        { cx: 0.72 + Math.cos(t * 0.9) * 0.12, cy: 0.3 + Math.sin(t * 0.7) * 0.1, r: 0.52, color: 'rgba(20, 184, 166, 0.12)' },
        { cx: 0.5 + Math.sin(t * 1.1) * 0.16, cy: 0.78 + Math.cos(t * 0.6) * 0.08, r: 0.6, color: 'rgba(139, 92, 246, 0.1)' },
      ];
      for (const b of bands) {
        const g = ctx.createRadialGradient(
          width * b.cx,
          height * b.cy,
          0,
          width * b.cx,
          height * b.cy,
          Math.max(width, height) * b.r
        );
        g.addColorStop(0, b.color);
        g.addColorStop(1, 'rgba(12, 11, 10, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, width, height);
      }
    };

    const drawSynthgrid = (time: number, move: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const horizonY = height * 0.56;
      const glow = ctx.createRadialGradient(
        width * 0.5,
        horizonY,
        10,
        width * 0.5,
        horizonY,
        Math.max(width, height) * 0.52
      );
      glow.addColorStop(0, 'rgba(249, 115, 22, 0.2)');
      glow.addColorStop(0.35, 'rgba(217, 70, 239, 0.09)');
      glow.addColorStop(1, 'rgba(12, 11, 10, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(249, 115, 22, 0.16)';
      ctx.lineWidth = 1;
      const vLines = 16;
      for (let i = -vLines; i <= vLines; i++) {
        ctx.beginPath();
        ctx.moveTo(width * 0.5 + i * 24, horizonY);
        ctx.lineTo(width * 0.5 + i * 190, height + 40);
        ctx.stroke();
      }

      const speed = move ? (time * (reduced ? 0.00012 : 0.00028)) % 1 : 0.3;
      const hRows = 14;
      for (let i = 0; i < hRows; i++) {
        const p = (i + speed) / hRows;
        const y = horizonY + Math.pow(p, 2.2) * (height - horizonY + 20);
        ctx.strokeStyle = `rgba(249, 115, 22, ${0.05 + p * 0.16})`;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    };

    const drawStarfield = (time: number, move: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const neb = ctx.createRadialGradient(
        width * 0.78,
        height * 0.22,
        0,
        width * 0.78,
        height * 0.22,
        Math.max(width, height) * 0.55
      );
      neb.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      neb.addColorStop(0.5, 'rgba(249, 115, 22, 0.04)');
      neb.addColorStop(1, 'rgba(12, 11, 10, 0)');
      ctx.fillStyle = neb;
      ctx.fillRect(0, 0, width, height);

      for (const s of stars) {
        if (move) {
          s.y += (reduced ? 0.08 : 0.18) * s.z;
          if (s.y > height + 4) {
            s.y = -4;
            s.x = Math.random() * width;
          }
        }
        const twinkle = move ? 0.55 + Math.sin(time * 0.002 + s.phase) * 0.45 : 0.75;
        ctx.fillStyle = `rgba(244, 239, 232, ${0.18 + s.z * 0.42 * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 0.7 + s.z * 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const paint = (time: number, move: boolean) => {
      if (canvasMode === 'matrix') drawMatrix(time, move);
      else if (canvasMode === 'aurora') drawAurora(time);
      else if (canvasMode === 'synthgrid') drawSynthgrid(time, move);
      else if (canvasMode === 'starfield') drawStarfield(time, move);
      else drawEmbers(time, move);
    };

    // Prime matrix canvas background
    if (canvasMode === 'matrix') {
      ctx.fillStyle = '#0c0b0a';
      ctx.fillRect(0, 0, width, height);
    }

    const renderFrame = (time: number) => {
      if (paused) {
        rafId = null;
        return;
      }
      paint(time, true);
      rafId = window.requestAnimationFrame(renderFrame);
    };

    const handleVisibility = () => {
      paused = document.hidden;
      if (!paused && animate && rafId === null) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
      if (paused && rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', handleVisibility);

    if (animate && !paused) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      paint(0, false);
    }

    return () => {
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibility);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [useCanvas, canvasMode, animate, reduced]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {customMedia?.kind === 'video' ? (
        <>
          <video
            src={customMedia.url}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-[#0c0b0a]/62" />
        </>
      ) : customMedia?.kind === 'image' ? (
        <>
          <img
            src={customMedia.url}
            alt=""
            className={`h-full w-full object-cover opacity-60 ${
              animate && !reduced ? 'anim-bg-pan' : ''
            }`}
          />
          <div className="absolute inset-0 bg-[#0c0b0a]/65" />
        </>
      ) : artworkOption?.imageUrl ? (
        <>
          <img
            src={artworkOption.imageUrl}
            alt=""
            className={`h-full w-full object-cover opacity-65 ${
              animate && !reduced ? 'anim-bg-pan' : ''
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0c0b0a]/68 via-[#0c0b0a]/55 to-[#0c0b0a]/82" />
        </>
      ) : (
        <canvas ref={canvasRef} className="h-full w-full" />
      )}
    </div>
  );
}
