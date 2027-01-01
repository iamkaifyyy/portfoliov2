"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playElectricitySound } from "../lib/neon-sound";

export default function NeonName() {
  const [isFlickering, setIsFlickering] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const flickerTimeoutRef = useRef<number | null>(null);
  const nextFlickerTimeoutRef = useRef<number | null>(null);

  const getAudioContext = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  }, []);

  const triggerFlicker = useCallback(
    (withSound: boolean, volume = 1) => {
      setIsFlickering(false);
      if (flickerTimeoutRef.current !== null) {
        window.clearTimeout(flickerTimeoutRef.current);
      }

      window.requestAnimationFrame(() => {
        setIsFlickering(true);
        flickerTimeoutRef.current = window.setTimeout(() => {
          setIsFlickering(false);
        }, 480);
      });

      if (!withSound) return;
      if (document.documentElement.dataset.muted === "true") return;

      const ctx = audioCtxRef.current;
      if (!ctx) return;

      if (ctx.state === "suspended") {
        void ctx.resume().then(() => {
          if (document.documentElement.dataset.muted !== "true") {
            playElectricitySound(ctx, volume);
          }
        });
      } else {
        playElectricitySound(ctx, volume);
      }
    },
    []
  );

  // Unlock AudioContext on the user's first pointer/key interaction
  useEffect(() => {
    const unlock = () => {
      const ctx = getAudioContext();
      if (ctx && ctx.state === "suspended") {
        void ctx.resume();
      }
    };
    window.addEventListener("pointerdown", unlock, { passive: true, once: true });
    window.addEventListener("keydown", unlock, { passive: true, once: true });
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [getAudioContext]);

  // Periodic visual neon flicker (silent — sound plays only on click/hover/focus)
  useEffect(() => {
    const scheduleNext = () => {
      const delay = 3200 + Math.random() * 3800;
      nextFlickerTimeoutRef.current = window.setTimeout(() => {
        triggerFlicker(false);
        scheduleNext();
      }, delay);
    };

    const initialTimer = window.setTimeout(() => {
      triggerFlicker(false);
      scheduleNext();
    }, 1200);

    return () => {
      window.clearTimeout(initialTimer);
      if (nextFlickerTimeoutRef.current !== null) {
        window.clearTimeout(nextFlickerTimeoutRef.current);
      }
      if (flickerTimeoutRef.current !== null) {
        window.clearTimeout(flickerTimeoutRef.current);
      }
    };
  }, [triggerFlicker]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, []);

  const handleInteract = () => {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      void ctx.resume();
    }
    triggerFlicker(true, 1);
  };

  return (
    <button
      type="button"
      lang="zh-HK"
      onMouseEnter={handleInteract}
      onFocus={handleInteract}
      onClick={handleInteract}
      title="啟飛 (Kaifyy)"
      className={`ynz-link ynz-neon cursor-pointer font-sans text-lg font-normal tracking-wide sm:text-xl ${
        isFlickering ? "ynz-neon-flickering" : ""
      }`}
    >
      啟飛
    </button>
  );
}
