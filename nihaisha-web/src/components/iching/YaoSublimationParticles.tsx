import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type YaoBurstMode = 'yang-to-yin' | 'yin-to-yang' | 'settle';

export interface YaoParticleBurstOptions {
  /** Normalized Y coordinate (0..1) inside the canvas container */
  rowRatioY: number;
  /** Optional normalized X center (default 0.5) */
  centerRatioX?: number;
  mode: YaoBurstMode;
}

export interface CoinImpactBurstOptions {
  isMoving: boolean;
  isYang: boolean;
}

export interface YaoSublimationParticlesHandle {
  burstYaoSublimation: (opts: YaoParticleBurstOptions) => void;
  burstCoinImpact: (opts: CoinImpactBurstOptions) => void;
}

interface SongParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  size: number;
  life: number;
  maxLife: number;
  color: string;
  rotation: number;
  vRot: number;
  shape: 'diamond' | 'bar' | 'dot';
  targetX?: number;
}

export const YaoSublimationParticles = forwardRef<
  YaoSublimationParticlesHandle,
  { className?: string }
>(({ className = '' }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<SongParticle[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameTimeRef = useRef<number>(0);

  const isReducedMotion = () =>
    typeof window !== 'undefined' &&
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const ensureCanvasSize = () => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(rect.width * dpr);
    const targetH = Math.round(rect.height * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    return { canvas, width: rect.width, height: rect.height, dpr };
  };

  const getPalette = () => {
    const isInk =
      typeof document !== 'undefined' &&
      document.documentElement.classList.contains('theme-ink');
    if (isInk) {
      return {
        cinnabar: '#F08374',
        cinnabarDeep: '#D65545',
        gold: '#EDBE6E',
        jade: '#77D4AA',
        ash: '#C6B7A2',
      };
    }
    return {
      cinnabar: '#A6281D',
      cinnabarDeep: '#C94436',
      gold: '#C07B1A',
      jade: '#2C6A4F',
      ash: '#6A5745',
    };
  };

  const startLoop = () => {
    if (rafRef.current !== null) return;
    lastFrameTimeRef.current = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastFrameTimeRef.current) / 1000, 0.05);
      lastFrameTimeRef.current = now;

      const info = ensureCanvasSize();
      if (!info) {
        rafRef.current = null;
        return;
      }
      const { canvas, width, height, dpr } = info;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const list = particlesRef.current;
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          list.splice(i, 1);
          continue;
        }

        // Gentle inward convergence force for yin-to-yang fusion before ascending
        if (p.targetX !== undefined && p.life < p.maxLife * 0.45) {
          p.vx += (p.targetX - p.x) * 6.5 * dt;
        }

        p.vx = (p.vx + p.ax * dt) * Math.pow(0.18, dt);
        p.vy = (p.vy + p.ay * dt) * Math.pow(0.32, dt);
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.rotation += p.vRot * dt;

        const progress = p.life / p.maxLife;
        // Crisp ease-in then calligraphic ink fade-out
        const alpha =
          progress < 0.14
            ? progress / 0.14
            : Math.max(0, 1 - Math.pow((progress - 0.14) / 0.86, 1.45));
        const currentSize = p.size * (1 - progress * 0.42);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.globalAlpha = alpha * 0.9;
        ctx.fillStyle = p.color;

        if (p.shape === 'diamond') {
          ctx.beginPath();
          ctx.moveTo(0, -currentSize);
          ctx.lineTo(currentSize * 0.72, 0);
          ctx.lineTo(0, currentSize);
          ctx.lineTo(-currentSize * 0.72, 0);
          ctx.closePath();
          ctx.fill();
        } else if (p.shape === 'bar') {
          ctx.fillRect(-currentSize * 1.4, -currentSize * 0.35, currentSize * 2.8, currentSize * 0.7);
        } else {
          ctx.fillRect(-currentSize * 0.55, -currentSize * 0.55, currentSize * 1.1, currentSize * 1.1);
        }
        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        ctx.clearRect(0, 0, width, height);
        rafRef.current = null;
      }
    };

    rafRef.current = window.requestAnimationFrame(step);
  };

  useImperativeHandle(ref, () => ({
    burstYaoSublimation({ rowRatioY, centerRatioX = 0.5, mode }) {
      if (isReducedMotion()) return;
      const info = ensureCanvasSize();
      if (!info) return;
      const { width, height } = info;
      const palette = getPalette();
      const cy = height * rowRatioY;
      const cx = width * centerRatioX;
      const spanX = Math.min(width * 0.34, 220);

      if (mode === 'yang-to-yin') {
        // 老阳裂阴: outward split from center seam + rising gold/cinnabar sublimation embers
        for (let i = 0; i < 36; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const isPlume = i < 14;
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * 14,
            y: cy + (Math.random() - 0.5) * 10,
            vx: isPlume
              ? (Math.random() - 0.5) * 65
              : side * (55 + Math.random() * 145),
            vy: isPlume
              ? -(55 + Math.random() * 85)
              : -(20 + Math.random() * 65),
            ax: 0,
            ay: -28,
            size: 2.2 + Math.random() * 2.8,
            life: 0,
            maxLife: 0.62 + Math.random() * 0.45,
            color:
              i % 3 === 0
                ? palette.gold
                : i % 5 === 0
                ? palette.cinnabarDeep
                : palette.cinnabar,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 5.2,
            shape: i % 4 === 0 ? 'bar' : i % 2 === 0 ? 'diamond' : 'dot',
          });
        }
      } else if (mode === 'yin-to-yang') {
        // 老阴合阳: converging sparks from both broken halves fusing into the center & rising
        for (let i = 0; i < 36; i++) {
          const side = i % 2 === 0 ? 1 : -1;
          const startX = cx + side * (26 + Math.random() * spanX * 0.72);
          particlesRef.current.push({
            x: startX,
            y: cy + (Math.random() - 0.5) * 12,
            vx: -side * (45 + Math.random() * 95),
            vy: -(24 + Math.random() * 72),
            ax: 0,
            ay: -34,
            size: 2.2 + Math.random() * 2.8,
            life: 0,
            maxLife: 0.68 + Math.random() * 0.42,
            color:
              i % 3 === 0
                ? palette.gold
                : i % 4 === 0
                ? palette.jade
                : palette.cinnabar,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 4.5,
            shape: i % 3 === 0 ? 'diamond' : 'dot',
            targetX: cx,
          });
        }
      } else {
        // Settle back to static: gentle ink-ash flecks drifting down
        for (let i = 0; i < 18; i++) {
          particlesRef.current.push({
            x: cx + (Math.random() - 0.5) * spanX * 1.4,
            y: cy + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 35,
            vy: 14 + Math.random() * 34,
            ax: 0,
            ay: 18,
            size: 1.8 + Math.random() * 1.8,
            life: 0,
            maxLife: 0.46 + Math.random() * 0.3,
            color: i % 3 === 0 ? palette.jade : palette.ash,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 2.5,
            shape: 'dot',
          });
        }
      }

      startLoop();
    },

    burstCoinImpact({ isMoving, isYang }) {
      if (isReducedMotion()) return;
      const info = ensureCanvasSize();
      if (!info) return;
      const { width, height } = info;
      const palette = getPalette();

      const coinXs = [width * 0.24, width * 0.5, width * 0.76];
      const coinY = height * 0.48;
      const perCoin = isMoving ? 15 : 8;

      coinXs.forEach(cx => {
        for (let i = 0; i < perCoin; i++) {
          const angle = (Math.PI * 2 * i) / perCoin + (Math.random() - 0.5) * 0.35;
          const speed = (isMoving ? 55 : 35) + Math.random() * (isMoving ? 105 : 55);
          particlesRef.current.push({
            x: cx + Math.cos(angle) * 14,
            y: coinY + Math.sin(angle) * 10,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed * 0.65 - (isMoving ? 42 : 12),
            ax: 0,
            ay: isMoving ? -26 : 24,
            size: (isMoving ? 2.4 : 1.7) + Math.random() * 2.1,
            life: 0,
            maxLife: (isMoving ? 0.68 : 0.44) + Math.random() * 0.34,
            color: isMoving
              ? i % 2 === 0
                ? palette.gold
                : isYang
                ? palette.cinnabar
                : palette.jade
              : i % 2 === 0
              ? palette.gold
              : palette.ash,
            rotation: Math.random() * Math.PI,
            vRot: (Math.random() - 0.5) * 6,
            shape: i % 3 === 0 ? 'diamond' : 'dot',
          });
        }
      });

      startLoop();
    },
  }));

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full z-20 ${className}`}
    />
  );
});

YaoSublimationParticles.displayName = 'YaoSublimationParticles';
