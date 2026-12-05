import { useEffect, useRef } from "react";

interface AmbientCanvasProps {
  mode: "intro" | "story" | "celebration";
  burstTrigger: number;
}

interface Star {
  x: number;
  y: number;
  r: number;
  alpha: number;
  speed: number;
  phase: number;
  tint: string;
}

interface GoldParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  phase: number;
}

interface Petal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
  swayPhase: number;
  swaySpeed: number;
  color: string;
  alpha: number;
}

interface FloatingHeart {
  x: number;
  y: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  color: string;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rotation: number;
  vRot: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
}

const PETAL_COLORS = [
  "rgba(244, 184, 206, 0.55)",
  "rgba(229, 143, 179, 0.50)",
  "rgba(199, 146, 234, 0.44)",
  "rgba(255, 214, 228, 0.48)",
];

const CONFETTI_COLORS = [
  "#f3c97b",
  "#f4b8ce",
  "#c792ea",
  "#fde68a",
  "#fb7185",
  "#e9d5ff",
];

const HEART_COLORS = [
  "rgba(244, 184, 206, 0.62)",
  "rgba(243, 201, 123, 0.52)",
  "rgba(216, 180, 254, 0.55)",
];

export function AmbientCanvas({ mode, burstTrigger }: AmbientCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const confettiRef = useRef<ConfettiPiece[]>([]);
  const spawnBurstRef = useRef<((count: number) => void) | null>(null);

  useEffect(() => {
    if (burstTrigger > 0 && spawnBurstRef.current) {
      spawnBurstRef.current(85);
    }
  }, [burstTrigger]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const isMobile = width < 768;
    const starCount = isMobile ? 75 : 130;
    const goldCount = isMobile ? 22 : 38;
    const petalCount = isMobile ? 12 : 22;
    const heartCount = isMobile ? 10 : 16;

    const stars: Star[] = Array.from({ length: starCount }, () => {
      const rand = Math.random();
      const tint =
        rand > 0.78 ? "#f3c97b" : rand > 0.56 ? "#f4b8ce" : "#f8f4ff";
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.6 + Math.random() * 1.5,
        alpha: 0.25 + Math.random() * 0.7,
        speed: 0.4 + Math.random() * 1.4,
        phase: Math.random() * Math.PI * 2,
        tint,
      };
    });

    const golds: GoldParticle[] = Array.from({ length: goldCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: -(0.16 + Math.random() * 0.34),
      r: 1.1 + Math.random() * 2.2,
      alpha: 0.2 + Math.random() * 0.55,
      phase: Math.random() * Math.PI * 2,
    }));

    const petals: Petal[] = Array.from({ length: petalCount }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: 0.15 + Math.random() * 0.3,
      vy: 0.32 + Math.random() * 0.45,
      size: 6 + Math.random() * 7,
      angle: Math.random() * Math.PI * 2,
      spin: (Math.random() - 0.5) * 0.02,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.014 + Math.random() * 0.018,
      color: PETAL_COLORS[Math.floor(Math.random() * PETAL_COLORS.length)],
      alpha: 0.45 + Math.random() * 0.4,
    }));

    const hearts: FloatingHeart[] = Array.from({ length: heartCount }, () => ({
      x: Math.random() * width,
      y: height + Math.random() * height * 0.7,
      vy: -(0.45 + Math.random() * 0.55),
      size: 8 + Math.random() * 10,
      alpha: 0.35 + Math.random() * 0.45,
      phase: Math.random() * Math.PI * 2,
      color: HEART_COLORS[Math.floor(Math.random() * HEART_COLORS.length)],
    }));

    spawnBurstRef.current = (count: number) => {
      if (prefersReducedMotion) return;
      const originX = width * 0.5;
      const originY = height * 0.45;
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.2 + Math.random() * 6.5;
        confettiRef.current.push({
          x: originX + (Math.random() - 0.5) * 80,
          y: originY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 3.2,
          w: 5 + Math.random() * 6,
          h: 3 + Math.random() * 4,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.16,
          color:
            CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
          alpha: 0.95,
          life: 0,
          maxLife: 170 + Math.random() * 110,
        });
      }
    };

    const drawHeart = (
      x: number,
      y: number,
      size: number,
      color: string,
      alpha: number
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = color;
      ctx.beginPath();
      const s = size * 0.5;
      ctx.moveTo(0, s * 0.35);
      ctx.bezierCurveTo(-s, -s * 0.35, -s * 0.9, -s * 1.25, 0, -s * 0.55);
      ctx.bezierCurveTo(s * 0.9, -s * 1.25, s, -s * 0.35, 0, s * 0.35);
      ctx.fill();
      ctx.restore();
    };

    const drawPetal = (p: Petal) => {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(
        p.size * 0.85,
        -p.size * 0.55,
        p.size * 0.75,
        p.size * 0.7,
        0,
        p.size
      );
      ctx.bezierCurveTo(
        -p.size * 0.75,
        p.size * 0.7,
        -p.size * 0.85,
        -p.size * 0.55,
        0,
        -p.size
      );
      ctx.fill();
      ctx.restore();
    };

    let rafId = 0;
    let time = 0;

    const renderFrame = () => {
      time += 0.016;
      ctx.clearRect(0, 0, width, height);
      const currentMode = modeRef.current;

      // 1. Twinkling stars
      for (const s of stars) {
        const twinkle = prefersReducedMotion
          ? 0.7
          : 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
        ctx.save();
        ctx.globalAlpha = s.alpha * twinkle;
        ctx.fillStyle = s.tint;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();

        if (s.r > 1.45) {
          ctx.globalAlpha = s.alpha * twinkle * 0.28;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r * 2.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (prefersReducedMotion) {
        return;
      }

      // 2. Golden glowing dust particles
      for (const g of golds) {
        g.x += g.vx + Math.sin(time + g.phase) * 0.08;
        g.y += g.vy;
        if (g.y < -16) {
          g.y = height + 16;
          g.x = Math.random() * width;
        }
        if (g.x < -16) g.x = width + 16;
        if (g.x > width + 16) g.x = -16;

        const glowAlpha =
          g.alpha * (0.55 + 0.45 * Math.sin(time * 1.5 + g.phase));
        ctx.save();
        ctx.globalAlpha = glowAlpha;
        const grad = ctx.createRadialGradient(g.x, g.y, 0, g.x, g.y, g.r * 3.4);
        grad.addColorStop(0, "rgba(253, 230, 138, 0.95)");
        grad.addColorStop(0.4, "rgba(243, 201, 123, 0.45)");
        grad.addColorStop(1, "rgba(243, 201, 123, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.r * 3.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 3. Floating flower petals (gentler in intro, fuller in story & celebration)
      const activePetalLimit =
        currentMode === "intro" ? Math.floor(petalCount * 0.55) : petalCount;
      for (let i = 0; i < activePetalLimit; i++) {
        const p = petals[i];
        p.swayPhase += p.swaySpeed;
        p.x += p.vx + Math.sin(p.swayPhase) * 0.42;
        p.y += p.vy;
        p.angle += p.spin;

        if (p.y > height + 24) {
          p.y = -24;
          p.x = Math.random() * width;
        }
        if (p.x > width + 24) p.x = -24;
        if (p.x < -24) p.x = width + 24;

        drawPetal(p);
      }

      // 4. Celebration floating hearts
      if (currentMode === "celebration") {
        for (const h of hearts) {
          h.y += h.vy;
          h.x += Math.sin(time * 1.1 + h.phase) * 0.38;
          if (h.y < -30) {
            h.y = height + 30;
            h.x = Math.random() * width;
          }
          const fadeNearTop = Math.min(1, Math.max(0, h.y / (height * 0.25)));
          drawHeart(h.x, h.y, h.size, h.color, h.alpha * fadeNearTop);
        }
      }

      // 5. Confetti bursts
      if (confettiRef.current.length > 0) {
        const alive: ConfettiPiece[] = [];
        for (const c of confettiRef.current) {
          c.life++;
          c.vy += 0.055; // Gentle gravity
          c.vx *= 0.992;
          c.x += c.vx;
          c.y += c.vy;
          c.rotation += c.vRot;

          const progress = c.life / c.maxLife;
          const alpha = progress > 0.7 ? (1 - progress) / 0.3 : 1;

          if (c.life < c.maxLife && c.y < height + 40) {
            ctx.save();
            ctx.translate(c.x, c.y);
            ctx.rotate(c.rotation);
            ctx.globalAlpha = Math.max(0, alpha * 0.92);
            ctx.fillStyle = c.color;
            ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
            ctx.restore();
            alive.push(c);
          }
        }
        confettiRef.current = alive;
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    renderFrame();

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
