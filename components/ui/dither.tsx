"use client";

import { useEffect, useRef } from "react";

// 8x8 Bayer ordered-dither threshold matrix (values 0..63)
const BAYER_8X8 = [
  0, 32, 8, 40, 2, 34, 10, 42,
  48, 16, 56, 24, 50, 18, 58, 26,
  12, 44, 4, 36, 14, 46, 6, 38,
  60, 28, 52, 20, 62, 30, 54, 22,
  3, 35, 11, 43, 1, 33, 9, 41,
  51, 19, 59, 27, 49, 17, 57, 25,
  15, 47, 7, 39, 13, 45, 5, 37,
  63, 31, 55, 23, 61, 29, 53, 21,
];

export type DitherProps = {
  pattern?: "horizon" | "radial" | "linear";
  colors?: string[];
  className?: string;
  dotSize?: number;
  gap?: number;
  speed?: number;
  flip?: boolean;
};

type RGBA = [number, number, number];

function parseColor(
  raw: string,
  style: CSSStyleDeclaration,
  probeCtx: CanvasRenderingContext2D
): RGBA {
  let value = raw.trim();

  // Resolve CSS var(--name) against the canvas element's computed style
  const varMatch = value.match(/^var\(\s*(--[^,\s)]+)(?:\s*,\s*(.+))?\)$/);
  if (varMatch) {
    const resolved = style.getPropertyValue(varMatch[1]).trim();
    value = resolved || (varMatch[2]?.trim() ?? "#000000");
  }

  probeCtx.fillStyle = "#000000";
  probeCtx.fillStyle = value;
  const normalized = probeCtx.fillStyle;

  if (normalized.startsWith("#")) {
    const hex = normalized.slice(1);
    const full =
      hex.length === 3
        ? hex
            .split("")
            .map((c) => c + c)
            .join("")
        : hex;
    return [
      Number.parseInt(full.slice(0, 2), 16) || 0,
      Number.parseInt(full.slice(2, 4), 16) || 0,
      Number.parseInt(full.slice(4, 6), 16) || 0,
    ];
  }

  const rgbMatch = normalized.match(/\d+/g);
  if (rgbMatch && rgbMatch.length >= 3) {
    return [
      Number.parseInt(rgbMatch[0], 10),
      Number.parseInt(rgbMatch[1], 10),
      Number.parseInt(rgbMatch[2], 10),
    ];
  }

  return [124, 58, 237];
}

function mixRGB(a: RGBA, b: RGBA, t: number): RGBA {
  const c = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * c),
    Math.round(a[1] + (b[1] - a[1]) * c),
    Math.round(a[2] + (b[2] - a[2]) * c),
  ];
}

function samplePalette(palette: RGBA[], t: number): RGBA {
  if (palette.length === 0) return [124, 58, 237];
  if (palette.length === 1) return palette[0];
  const clamped = Math.max(0, Math.min(1, t));
  const scaled = clamped * (palette.length - 1);
  const idx = Math.floor(scaled);
  const next = Math.min(palette.length - 1, idx + 1);
  return mixRGB(palette[idx], palette[next], scaled - idx);
}

export function Dither({
  pattern = "horizon",
  colors = ["#c4b5fd", "#7c3aed", "#4c1d95"],
  className = "",
  dotSize = 2.5,
  gap = 2,
  speed = 0.6,
  flip = false,
}: DitherProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const colorsKey = colors.join("|");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const probeCanvas = document.createElement("canvas");
    probeCanvas.width = 1;
    probeCanvas.height = 1;
    const probeCtx = probeCanvas.getContext("2d");
    if (!probeCtx) return;

    const colorList = colorsKey.split("|").filter(Boolean);
    let palette: RGBA[] = [];
    let width = 0;
    let height = 0;
    let rafId = 0;
    let paused = document.hidden;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const readPalette = () => {
      const style = getComputedStyle(canvas);
      palette = colorList.map((c) => parseColor(c, style, probeCtx));
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (timeSec: number) => {
      if (width === 0 || height === 0 || palette.length === 0) return;

      ctx.clearRect(0, 0, width, height);

      const step = Math.max(2, dotSize + gap);
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / step);

      for (let row = 0; row < rows; row++) {
        const rawNy = rows > 1 ? row / (rows - 1) : 0;
        const ny = flip ? 1 - rawNy : rawNy; // 0 = open edge, 1 = anchored horizon edge
        const py = row * step;

        for (let col = 0; col < cols; col++) {
          const nx = cols > 1 ? col / (cols - 1) : 0.5;
          const dx = nx - 0.5;

          let intensity = 0;
          if (pattern === "horizon") {
            // Curved horizon arc sweeping upward at the center with gentle drift
            const wave =
              Math.sin(nx * Math.PI * 2.2 + timeSec * 0.7) * 0.03 +
              Math.cos(nx * Math.PI * 3.8 - timeSec * 0.45) * 0.015;
            const arch = 1 - Math.pow(dx * 1.45, 2) * 0.62;
            const horizonLine = 0.08 + arch * 0.24 + wave;
            const t = (ny - horizonLine) / Math.max(0.18, 1 - horizonLine);
            const clamped = Math.max(0, Math.min(1, t));
            // Smooth curve so dots feather cleanly out into the background
            intensity = Math.pow(clamped, 1.55);
            // Soft horizontal vignette so sides still reach the edge subtly
            const edgeFade = 1 - Math.pow(Math.abs(dx) * 1.9, 2.8) * 0.28;
            intensity *= Math.max(0, edgeFade);
          } else if (pattern === "radial") {
            const dist = Math.hypot(dx * 1.6, ny - 0.5) * 1.35;
            const pulse = Math.sin(timeSec * 0.9) * 0.04;
            intensity = Math.max(0, Math.min(1, 1 - dist + pulse));
            intensity = Math.pow(intensity, 1.4);
          } else {
            const wave = Math.sin(nx * 3 + timeSec * 0.6) * 0.04;
            intensity = Math.max(0, Math.min(1, Math.pow(ny + wave, 1.35)));
          }

          if (intensity <= 0.01) continue;

          const bayerIndex = (row & 7) * 8 + (col & 7);
          const threshold = (BAYER_8X8[bayerIndex] + 0.5) / 64;

          if (intensity <= threshold) continue;

          // Subtle alpha ramp near threshold for crisp yet airy dot distribution
          const colorT = Math.min(1, Math.max(0, (intensity - 0.12) / 0.88));
          const [r, g, b] = samplePalette(palette, colorT);
          const alpha = Math.min(1, 0.38 + intensity * 0.62);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
          ctx.fillRect(col * step, py, dotSize, dotSize);
        }
      }
    };

    const startTime = performance.now();
    const tick = (now: number) => {
      if (paused) return;
      const elapsed = ((now - startTime) / 1000) * speed;
      draw(elapsed);
      rafId = requestAnimationFrame(tick);
    };

    readPalette();
    resize();
    draw(0);

    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (prefersReducedMotion || paused) {
        draw(0);
      }
    });
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      readPalette();
      if (prefersReducedMotion || paused) {
        draw(0);
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const handleVisibility = () => {
      paused = document.hidden;
      if (paused) {
        cancelAnimationFrame(rafId);
      } else if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(tick);
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    if (!prefersReducedMotion && !paused) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [colorsKey, dotSize, flip, gap, pattern, speed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
