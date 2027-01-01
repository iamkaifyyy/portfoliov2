"use client";

import { useEffect } from "react";
import { playElectricitySound } from "../lib/neon-sound";

export default function NeonSoundListener() {
  useEffect(() => {
    let audioCtx: AudioContext | null = null;
    let lastPlayedAt = 0;

    const getAudioContext = () => {
      const AudioCtx =
        window.AudioContext ||
        (window as Window & { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      if (!audioCtx) {
        audioCtx = new AudioCtx();
      }
      return audioCtx;
    };

    const unlock = () => {
      const ctx = getAudioContext();
      if (ctx && ctx.state === "suspended") {
        void ctx.resume();
      }
    };

    const playForTarget = (target: EventTarget | null) => {
      if (!(target instanceof Element)) return;
      if (!target.matches(".ynz-neon-hover")) return;
      if (document.documentElement.dataset.muted === "true") return;

      const now = performance.now();
      if (now - lastPlayedAt < 180) return;
      lastPlayedAt = now;

      const ctx = getAudioContext();
      if (!ctx) return;

      if (ctx.state === "suspended") {
        void ctx.resume().then(() => {
          if (document.documentElement.dataset.muted !== "true") {
            playElectricitySound(ctx, 0.85);
          }
        });
      } else {
        playElectricitySound(ctx, 0.85);
      }
    };

    const handlePointerEnter = (event: PointerEvent) => {
      playForTarget(event.target);
    };

    const handleFocusIn = (event: FocusEvent) => {
      playForTarget(event.target);
    };

    const handleClick = (event: MouseEvent) => {
      playForTarget(event.target);
    };

    window.addEventListener("pointerdown", unlock, { passive: true, once: true });
    window.addEventListener("keydown", unlock, { passive: true, once: true });
    document.addEventListener("pointerenter", handlePointerEnter, true);
    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("click", handleClick);

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      document.removeEventListener("pointerenter", handlePointerEnter, true);
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("click", handleClick);
      if (audioCtx) {
        void audioCtx.close();
        audioCtx = null;
      }
    };
  }, []);

  return null;
}
