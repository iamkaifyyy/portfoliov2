"use client";

import { type MouseEvent, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import {
  LuInfinity,
  LuMoon,
  LuPrinter,
  LuSearch,
  LuSun,
  LuVolume2,
  LuVolumeX,
} from "react-icons/lu";
import { Magnetic } from "./Magnetic";
import SearchModal from "./SearchModal";

function playClickSound(ctx: AudioContext) {
  if (ctx.state === "suspended") {
    void ctx.resume();
  }

  const now = ctx.currentTime;

  // Short pitched transient for a crisp tactile tick
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(1100, now);
  osc.frequency.exponentialRampToValueAtTime(160, now + 0.028);

  oscGain.gain.setValueAtTime(0.38, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.035);

  // Filtered noise burst for a punchy mechanical click edge
  const sampleCount = Math.floor(ctx.sampleRate * 0.025);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const channel = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i++) {
    channel[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sampleCount * 0.4));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(2400, now);
  filter.Q.setValueAtTime(1.0, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.45, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.025);

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

function HoverSwoosh() {
  return (
    <svg
      className="ynz-swoosh pointer-events-none absolute -bottom-1 left-0 h-2 w-full overflow-visible text-current"
      viewBox="0 0 120 12"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path
        d="M2 8.5C36 2 84 2 118 7.5"
        pathLength={100}
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function Header() {
  const [isMuted, setIsMuted] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const isMutedRef = useRef(isMuted);
  const audioCtxRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setIsSearchOpen((prev) => !prev);
      } else if (!isTyping && event.key === "/" && !isSearchOpen) {
        event.preventDefault();
        setIsSearchOpen(true);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen]);

  useEffect(() => {
    isMutedRef.current = isMuted;
    document.documentElement.dataset.muted = isMuted ? "true" : "false";
  }, [isMuted]);

  const triggerClick = useCallback(() => {
    if (isMutedRef.current) return;
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    playClickSound(audioCtxRef.current);
  }, []);

  useEffect(() => {
    const handlePointerDown = () => {
      triggerClick();
    };
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [triggerClick]);

  const toggleMute = () => {
    setIsMuted((prev) => {
      const next = !prev;
      isMutedRef.current = next;
      if (next && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      if (!next) {
        triggerClick();
      }
      return next;
    });
  };

  const toggleDarkMode = (event: MouseEvent<HTMLButtonElement>) => {
    const next = !isDark;
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (!document.startViewTransition || prefersReducedMotion) {
      document.documentElement.classList.toggle("dark", next);
      setIsDark(next);
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const maxRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(() => {
      flushSync(() => {
        setIsDark(next);
      });
      document.documentElement.classList.toggle("dark", next);
    });

    void transition.ready.then(() => {
      const clipPath = next
        ? [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${maxRadius}px at ${x}px ${y}px)`,
          ]
        : [
            `circle(${maxRadius}px at ${x}px ${y}px)`,
            `circle(0px at ${x}px ${y}px)`,
          ];

      document.documentElement.animate(
        { clipPath },
        {
          duration: 550,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          fill: "forwards",
          pseudoElement: next
            ? "::view-transition-new(root)"
            : "::view-transition-old(root)",
        }
      );
    });
  };

  const controlClass =
    "ynz-link group relative inline-flex items-center justify-center p-1.5 -m-1.5 pb-1.5 text-foreground sm:p-1 sm:-m-1";
  const iconClass =
    "h-4 w-4 transition-transform duration-300 ease-out group-hover:scale-110";

  return (
    <header className="relative z-10 flex items-center justify-between text-foreground">
      <Magnetic intensity={0.3} range={72}>
        <a
          href="https://ynzstudio.vercel.app"
          target="_blank"
          rel="noopener noreferrer"
          className="ynz-link group relative inline-flex items-center gap-1.5 pb-1 text-base font-semibold tracking-tight text-foreground"
        >
          <LuInfinity
            className="h-4 w-4 ynz-tire-spin transition-transform duration-200 ease-out"
            strokeWidth={2.1}
            aria-hidden="true"
          />
          <span className="relative">
            ynzstudio
            <HoverSwoosh />
          </span>
        </a>
      </Magnetic>

      <nav
        aria-label="Header controls"
        className="flex items-center gap-3.5 text-foreground sm:gap-4"
      >
        <Magnetic intensity={0.4} range={56}>
          <button
            type="button"
            onClick={() => setIsSearchOpen(true)}
            aria-label="Search (⌘K)"
            title="Search (⌘K)"
            className={controlClass}
          >
            <LuSearch className={iconClass} strokeWidth={1.9} aria-hidden="true" />
            <HoverSwoosh />
          </button>
        </Magnetic>

        <Magnetic intensity={0.4} range={56}>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={isMuted ? "Unmute" : "Mute"}
            aria-pressed={isMuted}
            title={isMuted ? "Unmute" : "Mute"}
            className={controlClass}
          >
            {isMuted ? (
              <LuVolumeX className={iconClass} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <LuVolume2 className={iconClass} strokeWidth={1.9} aria-hidden="true" />
            )}
            <HoverSwoosh />
          </button>
        </Magnetic>

        <Magnetic intensity={0.4} range={56}>
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            aria-pressed={isDark}
            title={isDark ? "Light mode" : "Dark mode"}
            className={controlClass}
          >
            {isDark ? (
              <LuSun className={iconClass} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <LuMoon className={iconClass} strokeWidth={1.9} aria-hidden="true" />
            )}
            <HoverSwoosh />
          </button>
        </Magnetic>

        <Magnetic intensity={0.4} range={56}>
          <button
            type="button"
            onClick={() => window.print()}
            aria-label="Print"
            title="Print"
            className={controlClass}
          >
            <LuPrinter className={iconClass} strokeWidth={1.9} aria-hidden="true" />
            <HoverSwoosh />
          </button>
        </Magnetic>
      </nav>

      <SearchModal
        open={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
      />
    </header>
  );
}
