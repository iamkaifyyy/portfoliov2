"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type GunbarrelSceneProps = {
  open: boolean;
  onComplete: () => void;
  onSpeak?: (text: string) => void;
};

type Phase = "track" | "aim" | "fire" | "wash" | "fade";

function buildRiflingPaths(): string[] {
  // Authentic curved spiral lands of a Maurice Binder-style gunbarrel (viewBox 0 0 1000 1000)
  const paths: string[] = [];
  const count = 16;
  const innerR = 112;
  const outerR = 760;

  for (let i = 0; i < count; i++) {
    const a0 = (i / count) * Math.PI * 2;
    const twist = 0.72;
    const width = (Math.PI * 2) / (count * 2.15);

    const x1 = 500 + Math.cos(a0) * innerR;
    const y1 = 500 + Math.sin(a0) * innerR;
    const c1x = 500 + Math.cos(a0 + twist * 0.45) * 320;
    const c1y = 500 + Math.sin(a0 + twist * 0.45) * 320;
    const x2 = 500 + Math.cos(a0 + twist) * outerR;
    const y2 = 500 + Math.sin(a0 + twist) * outerR;

    const a1 = a0 + width;
    const x3 = 500 + Math.cos(a1 + twist) * outerR;
    const y3 = 500 + Math.sin(a1 + twist) * outerR;
    const c2x = 500 + Math.cos(a1 + twist * 0.45) * 320;
    const c2y = 500 + Math.sin(a1 + twist * 0.45) * 320;
    const x4 = 500 + Math.cos(a1) * innerR;
    const y4 = 500 + Math.sin(a1) * innerR;

    paths.push(
      `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(
        1
      )} ${x2.toFixed(1)} ${y2.toFixed(1)} L ${x3.toFixed(1)} ${y3.toFixed(
        1
      )} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x4.toFixed(1)} ${y4.toFixed(
        1
      )} Z`
    );
  }
  return paths;
}

function playGunbarrelAudio(
  ctx: AudioContext,
  stage: "intro" | "shot"
) {
  if (document.documentElement.dataset.muted === "true") return;
  if (ctx.state !== "running") return;

  const now = ctx.currentTime;

  if (stage === "intro") {
    // Classic suspenseful chromatic spy ostinato (E - F - F# - F)
    const motif = [
      { f: 82.41, t: 0.0, d: 0.34 },
      { f: 87.31, t: 0.34, d: 0.24 },
      { f: 92.5, t: 0.58, d: 0.34 },
      { f: 87.31, t: 0.92, d: 0.3 },
    ];
    motif.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(f, now + t);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(520, now + t);
      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.08, now + t + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + d + 0.02);
    });
  } else {
    // Punchy cinematic silenced gunshot + iconic E minor-major-9th brass chord
    const boom = ctx.createOscillator();
    const boomGain = ctx.createGain();
    boom.type = "sine";
    boom.frequency.setValueAtTime(210, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.28);
    boomGain.gain.setValueAtTime(0.28, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    boom.connect(boomGain);
    boomGain.connect(ctx.destination);
    boom.start(now);
    boom.stop(now + 0.32);

    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.22));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1450, now);
    filter.Q.setValueAtTime(0.75, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);

    // Classic spy chord ring-out right after the shot
    const chord = [164.81, 196.0, 246.94, 311.13, 369.99];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const lpf = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + 0.14 + i * 0.02);
      lpf.type = "lowpass";
      lpf.frequency.setValueAtTime(1150, now + 0.14);
      lpf.frequency.exponentialRampToValueAtTime(300, now + 1.8);
      gain.gain.setValueAtTime(0.001, now + 0.14 + i * 0.02);
      gain.gain.linearRampToValueAtTime(0.036, now + 0.19 + i * 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 1.85);
      osc.connect(lpf);
      lpf.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.14 + i * 0.02);
      osc.stop(now + 1.9);
    });
  }
}

export default function GunbarrelScene({
  open,
  onComplete,
  onSpeak,
}: GunbarrelSceneProps) {
  const [phase, setPhase] = useState<Phase>("track");
  const [progress, setProgress] = useState(0); // 0 -> 1 tracking across screen
  const [washProgress, setWashProgress] = useState(0); // 0 -> 1 crimson curtain drop
  const [shake, setShake] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [flash, setFlash] = useState(0);
  const [walkAngle, setWalkAngle] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const riflingPaths = useMemo(() => buildRiflingPaths(), []);

  useEffect(() => {
    if (!open) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtx) {
      try {
        audioCtxRef.current = new AudioCtx();
        if (audioCtxRef.current.state === "suspended") {
          void audioCtxRef.current.resume().then(() => {
            if (audioCtxRef.current) {
              playGunbarrelAudio(audioCtxRef.current, "intro");
            }
          });
        } else {
          playGunbarrelAudio(audioCtxRef.current, "intro");
        }
      } catch {
        // Ignore audio errors
      }
    }

    const start = performance.now();
    let rafId = 0;
    let fired = false;
    let spoke = false;
    let currentPhase: Phase = "track";
    const totalDur = reducedMotion ? 1600 : 4500;

    const tick = (now: number) => {
      const elapsed = now - start;

      if (reducedMotion) {
        setProgress(1);
        setPhase("fire");
        if (!fired) {
          fired = true;
          setFlash(0.6);
        }
        setFlash((f) => Math.max(0, f - 0.04));
        if (elapsed >= totalDur) {
          onComplete();
          return;
        }
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      if (elapsed < 1250) {
        // Tracking shot left -> center while walking
        const p = elapsed / 1250;
        const eased = 1 - Math.pow(1 - p, 2);
        setProgress(eased);
        setWalkAngle(Math.sin(elapsed * 0.013) * 16);
        if (currentPhase !== "track") {
          currentPhase = "track";
          setPhase("track");
        }
      } else if (elapsed < 1650) {
        // Lock center, turn & raise Walther PPK
        setProgress(1);
        setWalkAngle(0);
        if (currentPhase !== "aim") {
          currentPhase = "aim";
          setPhase("aim");
        }
      } else if (elapsed < 2200) {
        // Muzzle flash, gunshot & camera recoil shake!
        if (!fired) {
          fired = true;
          setFlash(1);
          if (audioCtxRef.current) {
            playGunbarrelAudio(audioCtxRef.current, "shot");
          }
        }
        if (currentPhase !== "fire") {
          currentPhase = "fire";
          setPhase("fire");
        }
        const fireAge = (elapsed - 1650) / 550;
        setFlash(Math.max(0, 1 - fireAge * 2.8));
        const shakeAmt = Math.max(0, (1 - fireAge * 2.2) * 10);
        setShake({
          x: (Math.random() * 2 - 1) * shakeAmt,
          y: (Math.random() * 2 - 1) * shakeAmt,
        });
      } else if (elapsed < 3750) {
        // Iconic crimson curtain washes down & aperture drifts slightly
        setShake({ x: 0, y: 0 });
        setFlash(0);
        if (currentPhase !== "wash") {
          currentPhase = "wash";
          setPhase("wash");
        }
        const wp = Math.min(1, (elapsed - 2200) / 950);
        setWashProgress(1 - Math.pow(1 - wp, 2.2));
        if (!spoke && elapsed >= 2550) {
          spoke = true;
          onSpeak?.("The name's Bond. James Bond.");
        }
      } else if (elapsed < totalDur) {
        if (currentPhase !== "fade") {
          currentPhase = "fade";
          setPhase("fade");
        }
      } else {
        onComplete();
        return;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onComplete();
      }
    };

    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("keydown", handleKey);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("keydown", handleKey);
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [open, onComplete, onSpeak]);

  if (!open) return null;

  // Spotlight center tracks from 18vw -> 50vw, then drifts slightly down during crimson wash
  const holeX = phase === "track" ? 18 + progress * 32 : 50 + (phase === "wash" || phase === "fade" ? Math.sin(washProgress * Math.PI) * 5 : 0);
  const holeY = phase === "wash" || phase === "fade" ? 50 + washProgress * 12 : 50;
  const barrelRotate = phase === "track" ? -18 + progress * 18 : phase === "wash" || phase === "fade" ? washProgress * 22 : 0;
  const armAngle = phase === "aim" || phase === "fire" || phase === "wash" || phase === "fade" ? -88 : Math.sin(walkAngle * 0.1) * 10;
  const gunVisible = phase !== "track";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="007 gunbarrel sequence"
      onClick={onComplete}
      className={`fixed inset-0 z-50 cursor-pointer select-none overflow-hidden bg-black transition-opacity duration-700 ${
        phase === "fade" ? "opacity-0" : "opacity-100"
      }`}
    >
      {/* Shaking cinema frame */}
      <div
        className="relative h-full w-full"
        style={{
          transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(
            1
          )}px, 0)`,
        }}
      >
        {/* Bright spotlight peephole */}
        <div
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#ffffff_0%,#f4f4f5_62%,#a1a1aa_100%)]"
          style={{
            clipPath: `circle(122px at ${holeX}% ${holeY}%)`,
          }}
        />

        {/* Iconic 007 sprite inside the spotlight barrel */}
        <div
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
          style={{
            left: `${holeX}%`,
            top: `${holeY + 1}%`,
            width: 72,
            height: 194,
          }}
        >
          <div className="relative h-full w-full">
            {/* Legs */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/agent-leg-l.png"
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain"
              style={{
                transformOrigin: "38.8% 61.8%",
                transform: `rotate(${(phase === "track" ? walkAngle : -5).toFixed(1)}deg)`,
              }}
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/agent-leg-r.png"
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain"
              style={{
                transformOrigin: "67.1% 61.8%",
                transform: `rotate(${(phase === "track" ? -walkAngle : 5).toFixed(1)}deg)`,
              }}
            />

            {/* Torso */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/agent-torso.png?v=3"
              alt="007"
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain"
            />

            {/* Left arm */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/agent-arm-l.png?v=2"
              alt=""
              draggable={false}
              className="absolute inset-0 h-full w-full object-contain"
              style={{
                transformOrigin: "20.0% 29.5%",
                transform: `rotate(${(phase === "track" ? -walkAngle * 0.55 : 10).toFixed(1)}deg)`,
              }}
            />

            {/* Right arm + Walther PPK */}
            <div
              className="absolute inset-0 transition-transform duration-150 ease-out"
              style={{
                transformOrigin: "82.4% 29.5%",
                transform: `rotate(${armAngle.toFixed(1)}deg)`,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/agent-walther.png?v=1"
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain transition-opacity duration-100"
                style={{ opacity: gunVisible ? 1 : 0 }}
              />
              {/* Muzzle flash inside barrel */}
              {flash > 0.05 && (
                <div
                  className="absolute h-14 w-14 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,#ffffff_0%,#fde68a_35%,#f97316_68%,transparent_76%)]"
                  style={{
                    left: "83.5%",
                    top: "75.5%",
                    opacity: flash,
                    transform: `translate(-50%, -50%) scale(${(0.8 + flash * 1.4).toFixed(2)})`,
                  }}
                />
              )}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/agent-arm-r.png?v=3"
                alt=""
                draggable={false}
                className="absolute inset-0 h-full w-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Spiral-rifled gunbarrel surround SVG */}
        <svg
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          className="pointer-events-none absolute inset-0 h-full w-full"
          style={{
            transform: `translate(${(holeX - 50) * 0.4}%, ${(holeY - 50) * 0.4}%) rotate(${barrelRotate.toFixed(1)}deg) scale(1.18)`,
          }}
        >
          <defs>
            <mask id="ynz-barrel-hole">
              <rect x="-200" y="-200" width="1400" height="1400" fill="white" />
              <circle cx="500" cy="500" r="112" fill="black" />
            </mask>
            <radialGradient id="ynz-barrel-metal" cx="50%" cy="50%" r="55%">
              <stop offset="16%" stopColor="#e4e4e7" stopOpacity="0.95" />
              <stop offset="32%" stopColor="#52525b" stopOpacity="0.95" />
              <stop offset="68%" stopColor="#18181b" stopOpacity="0.98" />
              <stop offset="100%" stopColor="#09090b" stopOpacity="1" />
            </radialGradient>
          </defs>

          <g mask="url(#ynz-barrel-hole)">
            <rect
              x="-200"
              y="-200"
              width="1400"
              height="1400"
              fill="url(#ynz-barrel-metal)"
            />
            {riflingPaths.map((d, idx) => (
              <path
                key={idx}
                d={d}
                fill={idx % 2 === 0 ? "#fafafa" : "#27272a"}
                opacity={idx % 2 === 0 ? 0.28 : 0.72}
              />
            ))}
          </g>
          {/* Crisp metallic inner rim */}
          <circle
            cx="500"
            cy="500"
            r="112"
            fill="none"
            stroke="#f4f4f5"
            strokeWidth="3"
            opacity="0.7"
          />
        </svg>

        {/* Iconic crimson curtain wash draining down after the shot */}
        {(phase === "wash" || phase === "fade") && (
          <svg
            viewBox="0 0 1200 800"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 top-0 h-[115%] w-full"
            style={{
              transform: `translateY(${(-100 + washProgress * 100).toFixed(1)}%)`,
              opacity: 0.78,
            }}
          >
            <defs>
              <linearGradient id="ynz-crimson" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7f1d1d" />
                <stop offset="65%" stopColor="#b91c1c" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>
            </defs>
            <path
              d="M0 0 H1200 V720 Q1140 765 1080 715 T940 735 T790 705 T640 750 T500 710 T340 740 T180 705 T0 735 Z"
              fill="url(#ynz-crimson)"
            />
          </svg>
        )}

        {/* Brief white gunshot flash frame */}
        {flash > 0.02 && (
          <div
            className="pointer-events-none absolute inset-0 bg-white"
            style={{ opacity: flash * 0.45 }}
          />
        )}

        {/* Subtle 007 emblem sign-off during the wash */}
        {(phase === "wash" || phase === "fade") && washProgress > 0.55 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-14 text-center">
            <span className="font-serif text-4xl tracking-[0.28em] text-white/90 drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] sm:text-5xl">
              007
            </span>
          </div>
        )}
      </div>

      {/* Subtle skip hint */}
      <span className="pointer-events-none fixed right-5 bottom-5 font-mono text-[11px] tracking-widest text-white/60 uppercase">
        Click or Esc to skip
      </span>
    </div>
  );
}
