"use client";

import { useEffect, useRef } from "react";

export type GradientASCIIProps = {
  colors?: string[];
  shape?: "horizon" | "wave" | "radial";
  characters?: string;
  cellSize?: number;
  density?: number;
  glyphOpacity?: number;
  glow?: number;
  depthOfField?: number;
  flicker?: number;
  softness?: number;
  scale?: number;
  flow?: number;
  speed?: number;
  gradientOpacity?: number;
  grain?: number;
  variation?: number;
  mouseInteraction?: boolean;
  scrambleRadius?: number;
  clickEffect?: "wave" | "none";
  intro?: boolean;
  lightMode?: boolean;
  className?: string;
};

type RGB = [number, number, number];
type WavePulse = { x: number; y: number; start: number };

function hexToRgb(hex: string): RGB {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = Number.parseInt(full, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function lerpColor(a: RGB, b: RGB, t: number): RGB {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

function samplePalette(palette: RGB[], t: number): RGB {
  const clamped = Math.max(0, Math.min(1, t));
  if (palette.length === 1) return palette[0];
  const scaled = clamped * (palette.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(palette.length - 1, idx + 1);
  return lerpColor(palette[idx], palette[next], scaled - idx);
}

function hash2d(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123;
  return n - Math.floor(n);
}

export default function GradientASCII({
  colors = ["#1e3fd8", "#38bdf8", "#a5d8ff", "#f6f8ff"],
  shape = "horizon",
  characters = " =+xX0S8#@",
  cellSize = 18,
  density = 0.8,
  glyphOpacity = 0.85,
  glow = 0.2,
  depthOfField = 0,
  flicker = 0.2,
  softness = 0.5,
  scale = 1,
  flow = 0.5,
  speed = 1,
  gradientOpacity = 0.9,
  grain = 0.08,
  variation = 0,
  mouseInteraction = true,
  scrambleRadius = 0.1,
  clickEffect = "wave",
  intro = true,
  lightMode = false,
  className = "",
}: GradientASCIIProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -1,
    y: -1,
    active: false,
  });
  const wavesRef = useRef<WavePulse[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const palette = colors.map(hexToRgb);
    const glyphs = characters.length > 0 ? characters : " =+xX0S8#@";
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const handleMove = (event: PointerEvent) => {
      if (!mouseInteraction) return;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      pointerRef.current = {
        x,
        y,
        active: x >= 0 && x <= 1 && y >= 0 && y <= 1,
      };
    };

    const handleLeave = () => {
      pointerRef.current.active = false;
    };

    const handleClick = (event: MouseEvent) => {
      if (clickEffect !== "wave") return;
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) {
        wavesRef.current.push({ x, y, start: performance.now() });
        if (wavesRef.current.length > 4) {
          wavesRef.current.shift();
        }
      }
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    document.addEventListener("mouseleave", handleLeave);
    window.addEventListener("click", handleClick);

    const draw = (now: number) => {
      const elapsed = (now - startTime) * 0.001;
      const t = reducedMotion ? 0 : elapsed * speed;
      const introProgress =
        intro && !reducedMotion ? Math.min(1, elapsed / 0.9) : 1;

      ctx.clearRect(0, 0, width, height);

      // Base top-to-bottom gradient (dark at top -> light fading down)
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      palette.forEach((rgb, i) => {
        const stop = palette.length === 1 ? 0 : i / (palette.length - 1);
        grad.addColorStop(
          stop,
          `rgba(${Math.round(rgb[0])}, ${Math.round(rgb[1])}, ${Math.round(
            rgb[2]
          )}, ${gradientOpacity * introProgress})`
        );
      });
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Prune expired click waves
      wavesRef.current = wavesRef.current.filter(
        (w) => (now - w.start) * 0.001 < 1.8
      );

      const cols = Math.ceil(width / cellSize);
      const rows = Math.ceil(height / cellSize);
      const fontSize = Math.max(9, Math.round(cellSize * 0.72));
      ctx.font = `600 ${fontSize}px ui-monospace, SFMono-Regular, Menlo, monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const invScale = 1 / Math.max(0.25, scale);
      const soft = Math.max(0.15, softness);
      const aspect = width / Math.max(1, height);
      const ptr = pointerRef.current;

      for (let r = 0; r < rows; r++) {
        const ny = (r + 0.5) / rows;
        for (let c = 0; c < cols; c++) {
          const nx = (c + 0.5) / cols;

          const cellSeed = hash2d(c, r, variation + 1);
          if (cellSeed > density) continue;

          // Shape intensity field: strongest at top horizon, curving organically down
          let field = 0;
          if (shape === "horizon") {
            const waveOffset =
              Math.sin(nx * 5.2 * invScale + t * 0.75 * flow) * 0.08 +
              Math.cos(nx * 11.3 * invScale - t * 0.45 * flow) * 0.035;
            const d = ny - (0.38 + waveOffset);
            field = Math.max(0, Math.min(1, 1 - Math.max(0, d) / soft));
            // Keep rich intensity right along the top edge
            field = Math.pow(field, 1.08);
          } else if (shape === "radial") {
            const dx = (nx - 0.5) * aspect;
            const dy = ny - 0.1;
            const dist = Math.hypot(dx, dy) * invScale;
            field = Math.max(0, 1 - dist / (0.85 * soft));
          } else {
            const wave =
              0.5 +
              0.5 *
                Math.sin(
                  nx * 6 * invScale + ny * 3 * invScale - t * 0.9 * flow
                );
            field = wave * (1 - ny * 0.8);
          }

          // Subtle animated grain & flicker
          const grainAmt =
            (hash2d(c, r, Math.floor(t * 6) + variation) - 0.5) * grain * 2;
          const flickAmt =
            flicker > 0
              ? (hash2d(c + 13, r + 7, Math.floor(t * 9)) - 0.5) * flicker
              : 0;

          // Click wave impulse
          let waveBoost = 0;
          let scramble = 0;
          for (const w of wavesRef.current) {
            const age = (now - w.start) * 0.001;
            const dx = (nx - w.x) * aspect;
            const dy = ny - w.y;
            const dist = Math.hypot(dx, dy);
            const ring = Math.exp(-Math.pow((dist - age * 1.1) / 0.14, 2));
            waveBoost = Math.max(waveBoost, ring * (1 - age / 1.8));
          }

          // Mouse scramble ripple
          if (mouseInteraction && ptr.active) {
            const dx = (nx - ptr.x) * aspect;
            const dy = ny - ptr.y;
            const dist = Math.hypot(dx, dy);
            const rad = Math.max(0.05, scrambleRadius * 2.2);
            if (dist < rad) {
              scramble = 1 - dist / rad;
            }
          }

          let energy = field + grainAmt + flickAmt + waveBoost * 0.65;
          energy = Math.max(0, Math.min(1, energy));
          if (energy <= 0.04 && scramble <= 0.02) continue;

          // Choose character from energy ramp (scrambled near pointer)
          let idx = Math.floor(energy * (glyphs.length - 1));
          if (scramble > 0.05) {
            const jitter = Math.floor(
              hash2d(c, r, Math.floor(elapsed * 24)) * glyphs.length
            );
            idx = Math.round(idx * (1 - scramble) + jitter * scramble);
          }
          idx = Math.max(0, Math.min(glyphs.length - 1, idx));
          const ch = glyphs[idx];
          if (ch === " ") continue;

          // Contrasting glyph color: light crisp glyphs on dark top, subtle deeper blue as it fades light
          const baseRgb = samplePalette(
            palette,
            Math.max(0, Math.min(1, ny))
          );
          const ink: RGB = lightMode
            ? [
                Math.max(0, baseRgb[0] - 80),
                Math.max(0, baseRgb[1] - 80),
                Math.max(0, baseRgb[2] - 40),
              ]
            : [
                Math.min(255, baseRgb[0] + (1 - ny) * 185 + waveBoost * 80),
                Math.min(255, baseRgb[1] + (1 - ny) * 175 + waveBoost * 80),
                Math.min(255, baseRgb[2] + (1 - ny) * 95 + waveBoost * 80),
              ];

          const alpha =
            Math.min(
              1,
              (energy * 0.9 + waveBoost * 0.5 + scramble * 0.35) * glyphOpacity
            ) *
            introProgress *
            (depthOfField > 0 ? Math.max(0.35, 1 - ny * depthOfField) : 1);

          const px = c * cellSize + cellSize / 2;
          const py = r * cellSize + cellSize / 2;

          if (glow > 0 && (energy > 0.65 || waveBoost > 0.25)) {
            ctx.shadowBlur = glow * 18;
            ctx.shadowColor = `rgba(165, 216, 255, ${0.55 * alpha})`;
          } else {
            ctx.shadowBlur = 0;
          }

          ctx.fillStyle = `rgba(${Math.round(ink[0])}, ${Math.round(
            ink[1]
          )}, ${Math.round(ink[2])}, ${alpha.toFixed(3)})`;
          ctx.fillText(ch, px, py);
        }
      }
      ctx.shadowBlur = 0;

      if (!reducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("pointermove", handleMove);
      document.removeEventListener("mouseleave", handleLeave);
      window.removeEventListener("click", handleClick);
    };
  }, [
    colors,
    shape,
    characters,
    cellSize,
    density,
    glyphOpacity,
    glow,
    depthOfField,
    flicker,
    softness,
    scale,
    flow,
    speed,
    gradientOpacity,
    grain,
    variation,
    mouseInteraction,
    scrambleRadius,
    clickEffect,
    intro,
    lightMode,
  ]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`block h-full w-full ${className}`}
    />
  );
}
