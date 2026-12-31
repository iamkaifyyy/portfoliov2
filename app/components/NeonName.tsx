"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function playElectricitySound(ctx: AudioContext, volume = 1) {
  if (ctx.state !== "running") return;

  const now = ctx.currentTime;
  const duration = 0.44;

  // Low-frequency electrical transformer buzz (60Hz / 120Hz hum)
  const hum = ctx.createOscillator();
  const humFilter = ctx.createBiquadFilter();
  const humGain = ctx.createGain();
  hum.type = "sawtooth";
  hum.frequency.setValueAtTime(120, now);
  hum.frequency.setValueAtTime(112, now + 0.14);
  hum.frequency.setValueAtTime(126, now + 0.24);
  humFilter.type = "bandpass";
  humFilter.frequency.setValueAtTime(340, now);
  humFilter.Q.setValueAtTime(2.5, now);

  humGain.gain.setValueAtTime(0.0001, now);
  humGain.gain.linearRampToValueAtTime(0.06 * volume, now + 0.02);
  humGain.gain.setValueAtTime(0.005 * volume, now + 0.08);
  humGain.gain.linearRampToValueAtTime(0.055 * volume, now + 0.15);
  humGain.gain.setValueAtTime(0.004 * volume, now + 0.22);
  humGain.gain.linearRampToValueAtTime(0.04 * volume, now + 0.29);
  humGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  hum.connect(humFilter);
  humFilter.connect(humGain);
  humGain.connect(ctx.destination);
  hum.start(now);
  hum.stop(now + duration);

  // High-frequency electric arc crackle bursts synced with the flicker dips
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  const windows: Array<[number, number, number]> = [
    [0.04, 0.09, 0.9],
    [0.14, 0.19, 1.0],
    [0.25, 0.3, 0.75],
    [0.34, 0.37, 0.45],
  ];

  for (let i = 0; i < sampleCount; i++) {
    const t = i / ctx.sampleRate;
    let env = 0;
    for (const [start, end, amp] of windows) {
      if (t >= start && t <= end) {
        env = amp * (Math.random() > 0.35 ? 1 : 0.15);
        break;
      }
    }
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(3200, now);
  bandpass.Q.setValueAtTime(1.4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.14 * volume, now);

  noise.connect(bandpass);
  bandpass.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);
}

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
