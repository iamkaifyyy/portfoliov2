"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import GunbarrelScene from "./GunbarrelScene";

const SPRITE_H = 108;
const SPRITE_W = 40; // 85x228 aspect ratio * 108px height
const FLOOR_MARGIN = 6;
const GRAVITY = 2150;
const WALK_SPEED = 56;
const MAX_THROW_VX = 1650;
const MAX_THROW_VY = 1400;

type PointerSample = { x: number; y: number; t: number };

const LAND_QUOTES = [
  "Shaken, not stirred.",
  "Watch the tux!",
  "Smooth landing.",
  "007 reporting.",
];

const HOVER_QUOTES = [
  "I never left.",
  "License to kill.",
  "You only live twice…",
  "Bond. James Bond.",
  "007 reporting.",
];

type Mode = "walk" | "pause" | "drag" | "fall" | "settle";
type BondMove = "gunbarrel" | "coat" | "pose" | "dodge";

const MOVE_QUOTES: Record<BondMove, string[]> = {
  gunbarrel: ["Targets neutralized.", "Bond. James Bond.", "License to kill."],
  coat: ["Keep the tux sharp.", "Watch the tux!"],
  pose: ["The name's Bond.", "Shaken, not stirred.", "I never left."],
  dodge: ["Too slow.", "You only live twice…"],
};

const MOVE_ORDER: BondMove[] = ["gunbarrel", "coat", "pose", "dodge"];

function playSpySound(
  ctx: AudioContext,
  type: "grab" | "land" | BondMove,
  intensity = 1
) {
  if (document.documentElement.dataset.muted === "true") return;
  if (ctx.state !== "running") return;

  const now = ctx.currentTime;

  if (type === "grab") {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(280, now);
    osc.frequency.exponentialRampToValueAtTime(560, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);
  } else if (type === "land") {
    const vol = Math.min(0.18, 0.05 + intensity * 0.12);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  } else if (type === "gunbarrel") {
    // Crisp silenced "ptew!" shot (tight pitch drop + short filtered noise pop)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(920, now);
    osc.frequency.exponentialRampToValueAtTime(85, now + 0.09);
    oscGain.gain.setValueAtTime(0.16, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);

    const len = Math.floor(ctx.sampleRate * 0.1);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1800, now);
    filter.Q.setValueAtTime(0.9, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.18, now);
    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
  } else if (type === "coat" || type === "dodge") {
    // Subtle crisp tuxedo fabric swish / tactical dash whoosh
    const offsets = type === "coat" ? [0, 0.22] : [0];
    offsets.forEach((offset) => {
      const dur = type === "coat" ? 0.12 : 0.22;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) {
        const env = Math.sin((i / len) * Math.PI);
        ch[i] = (Math.random() * 2 - 1) * env;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buf;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(type === "coat" ? 1100 : 620, now + offset);
      filter.frequency.linearRampToValueAtTime(
        type === "coat" ? 2200 : 1480,
        now + offset + dur - 0.02
      );
      filter.Q.setValueAtTime(1.5, now + offset);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(type === "coat" ? 0.11 : 0.14, now + offset);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(now + offset);
    });
  } else {
    // Iconic spy minor-major-9th brass chord (E-G-B-D#)
    const notes = [164.81, 196.0, 246.94, 311.13];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(freq, now + i * 0.03);
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(980, now);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.65);
      gain.gain.setValueAtTime(0.001, now + i * 0.03);
      gain.gain.linearRampToValueAtTime(0.035, now + i * 0.03 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.65);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.03);
      osc.stop(now + 0.7);
    });
  }
}

function pickRandom<T>(arr: T[], idx: number): T {
  return arr[idx % arr.length];
}

const PREFERRED_UK_MALE =
  /\bdaniel\b|google uk english male|\barthur\b|\boliver\b|\bgeorge\b|\bbrian\b|\bryan\b|\bgordon\b|\bmalcolm\b|\bstephen\b/i;
const LIKELY_FEMALE =
  /\bkate\b|\bserena\b|\bmartha\b|\bstephanie\b|\blibby\b|\bsonia\b|\bhazel\b|\bsusan\b|\bfemale\b|\bfiona\b|\bmoira\b|\bamy\b|\bemma\b|\bsalli\b|\bvictoria\b|\btessa\b|\bcharlotte\b/i;
const PREFERRED_EN_MALE =
  /\bdaniel\b|\bdavid\b|\bmark\b|\bguy\b|\bthomas\b|\barthur\b|\boliver\b|\balex\b|\baaron\b|\bfred\b|\bgordon\b/i;

function pickBritishMaleVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const ukVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith("en-gb")
  );
  return (
    ukVoices.find((v) => PREFERRED_UK_MALE.test(v.name)) ??
    ukVoices.find((v) => !LIKELY_FEMALE.test(v.name)) ??
    ukVoices[0] ??
    voices.find(
      (v) =>
        v.lang.toLowerCase().startsWith("en") && PREFERRED_EN_MALE.test(v.name)
    ) ??
    null
  );
}

function stopSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors on restricted browsers
  }
}

export default function SecretAgentSprite() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const pivotRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const torsoRef = useRef<HTMLDivElement | null>(null);
  const armLRef = useRef<HTMLImageElement | null>(null);
  const armRGroupRef = useRef<HTMLDivElement | null>(null);
  const waltherRef = useRef<HTMLImageElement | null>(null);
  const muzzleRef = useRef<HTMLDivElement | null>(null);
  const legLRef = useRef<HTMLImageElement | null>(null);
  const legRRef = useRef<HTMLImageElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const dustRef = useRef<HTMLDivElement | null>(null);
  const barrelRef = useRef<HTMLDivElement | null>(null);
  const quoteRef = useRef<HTMLDivElement | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [quote, setQuote] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [glint, setGlint] = useState(false);
  const [gunbarrelOpen, setGunbarrelOpen] = useState(false);
  const gunbarrelOpenRef = useRef(false);

  const stateRef = useRef<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    facing: 1 | -1;
    mode: Mode;
    move: BondMove | null;
    moveStartedAt: number;
    moveEndsAt: number;
    shotFired: boolean;
    walkPhase: number;
    squashX: number;
    squashY: number;
    kneeDip: number;
    kneeSpread: number;
    rot: number;
    rotVel: number;
    omega: number;
    pivotX: number;
    pivotY: number;
    legLAngle: number;
    legRAngle: number;
    armLAngle: number;
    armRAngle: number;
    armLVel: number;
    armRVel: number;
    upperTilt: number;
    prevVx: number;
    prevVy: number;
    smoothVx: number;
    smoothVy: number;
    smoothAx: number;
    smoothAy: number;
    nextMoveAt: number;
    settleUntil: number;
    targetPtrX: number;
    targetPtrY: number;
    lastPointerX: number;
    lastPointerY: number;
    lastPointerT: number;
    samples: PointerSample[];
    cursorX: number;
    movedDistance: number;
    dustLife: number;
    dustX: number;
    dustY: number;
    barrelLife: number;
    muzzleLife: number;
    gunAlpha: number;
    hovering: boolean;
  }>({
    x: 60,
    y: 0,
    vx: 0,
    vy: 0,
    facing: 1,
    mode: "walk",
    move: null,
    moveStartedAt: 0,
    moveEndsAt: 0,
    shotFired: false,
    walkPhase: 0,
    squashX: 1,
    squashY: 1,
    kneeDip: 0,
    kneeSpread: 0,
    rot: 0,
    rotVel: 0,
    omega: 0,
    pivotX: SPRITE_W * 0.5,
    pivotY: SPRITE_H * 0.5,
    legLAngle: 0,
    legRAngle: 0,
    armLAngle: 0,
    armRAngle: 0,
    armLVel: 0,
    armRVel: 0,
    upperTilt: 0,
    prevVx: 0,
    prevVy: 0,
    smoothVx: 0,
    smoothVy: 0,
    smoothAx: 0,
    smoothAy: 0,
    nextMoveAt: 0,
    settleUntil: 0,
    targetPtrX: 0,
    targetPtrY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    lastPointerT: 0,
    samples: [],
    cursorX: 0,
    movedDistance: 0,
    dustLife: 0,
    dustX: 0,
    dustY: 0,
    barrelLife: 0,
    muzzleLife: 0,
    gunAlpha: 0,
    hovering: false,
  });

  const quoteTimerRef = useRef<number | null>(null);
  const speakTimerRef = useRef<number | null>(null);
  const speechIdRef = useRef(0);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const hasInteractedRef = useRef(false);
  const quoteIdxRef = useRef(0);
  const moveIdxRef = useRef(0);
  const glintTimerRef = useRef<number | null>(null);
  const hoverIdxRef = useRef(0);

  const speakQuote = useCallback((text: string, delayMs = 0) => {
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (document.documentElement.dataset.muted === "true") return;
    if (!hasInteractedRef.current) return;

    const myId = ++speechIdRef.current;

    const run = () => {
      if (myId !== speechIdRef.current) return;
      if (document.hidden) return;
      if (document.documentElement.dataset.muted === "true") return;

      try {
        const synth = window.speechSynthesis;
        synth.cancel();

        const utterance = new SpeechSynthesisUtterance(text);
        const voice = voiceRef.current ?? pickBritishMaleVoice(synth.getVoices());
        if (voice) {
          voiceRef.current = voice;
          utterance.voice = voice;
          utterance.lang = voice.lang;
        } else {
          utterance.lang = "en-GB";
        }
        // Calm, deep British baritone pacing
        utterance.pitch = 0.8;
        utterance.rate = 0.9;
        utterance.volume = 0.55;

        utterance.onend = () => {
          if (myId !== speechIdRef.current) return;
          if (quoteTimerRef.current !== null) {
            window.clearTimeout(quoteTimerRef.current);
          }
          quoteTimerRef.current = window.setTimeout(() => {
            setQuote(null);
          }, 450);
        };

        synth.speak(utterance);
      } catch {
        // Ignore speech synthesis errors on restricted browsers
      }
    };

    if (delayMs > 0) {
      speakTimerRef.current = window.setTimeout(run, delayMs);
    } else {
      run();
    }
  }, []);

  const getAudio = () => {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    return audioCtxRef.current;
  };

  const showQuote = useCallback(
    (
      text: string,
      duration = 2000,
      options?: { speak?: boolean; speakDelay?: number }
    ) => {
      setQuote(text);
      if (quoteTimerRef.current !== null) {
        window.clearTimeout(quoteTimerRef.current);
      }
      const shouldSpeak = options?.speak ?? false;
      const capDuration = shouldSpeak ? Math.max(duration, 4200) : duration;
      quoteTimerRef.current = window.setTimeout(() => {
        setQuote(null);
      }, capDuration);

      if (shouldSpeak) {
        speakQuote(text, options?.speakDelay ?? 0);
      }
    },
    [speakQuote]
  );

  const flashGlint = useCallback(() => {
    setGlint(true);
    if (glintTimerRef.current !== null) {
      window.clearTimeout(glintTimerRef.current);
    }
    glintTimerRef.current = window.setTimeout(() => setGlint(false), 900);
  }, []);

  const openGunbarrel = useCallback(() => {
    hasInteractedRef.current = true;
    gunbarrelOpenRef.current = true;
    setQuote(null);
    stopSpeech();
    setGunbarrelOpen(true);
  }, []);

  const closeGunbarrel = useCallback(() => {
    gunbarrelOpenRef.current = false;
    setGunbarrelOpen(false);
    stopSpeech();
  }, []);

  const handleGunbarrelSpeak = useCallback(
    (text: string) => speakQuote(text, 0),
    [speakQuote]
  );

  const startBondMove = useCallback(
    (move: BondMove, withSound: boolean) => {
      if (move === "gunbarrel" && withSound) {
        openGunbarrel();
        return;
      }

      const s = stateRef.current;
      const now = performance.now();
      s.mode = "settle";
      s.move = move;
      s.moveStartedAt = now;
      s.shotFired = false;

      const lines = MOVE_QUOTES[move];
      const line = pickRandom(lines, quoteIdxRef.current);
      quoteIdxRef.current += 1;

      if (move === "gunbarrel") {
        s.vx = 0;
        s.moveEndsAt = now + 1550;
        s.settleUntil = s.moveEndsAt;
        s.barrelLife = 1;
        flashGlint();
        showQuote(line, 2400, { speak: withSound, speakDelay: 420 });
        if (withSound) {
          const ctx = getAudio();
          if (ctx) {
            const fire = () => playSpySound(ctx, "gunbarrel");
            if (ctx.state === "suspended") {
              void ctx.resume().then(() => window.setTimeout(fire, 260));
            } else {
              window.setTimeout(fire, 260);
            }
          }
        }
      } else if (move === "coat") {
        s.vx = 0;
        s.moveEndsAt = now + 1350;
        s.settleUntil = s.moveEndsAt;
        showQuote(line, 2200, { speak: withSound, speakDelay: 260 });
        if (withSound) {
          const ctx = getAudio();
          if (ctx) {
            if (ctx.state === "suspended") {
              void ctx.resume().then(() => playSpySound(ctx, "coat"));
            } else {
              playSpySound(ctx, "coat");
            }
          }
        }
      } else if (move === "dodge") {
        // Quick tactical roll/dash forward with dust puff & Walther drawn!
        s.vx = s.facing * 240;
        s.moveEndsAt = now + 950;
        s.settleUntil = s.moveEndsAt;
        s.dustX = s.x + SPRITE_W / 2;
        s.dustY = window.innerHeight - FLOOR_MARGIN - 2;
        s.dustLife = 1;
        showQuote(line, 2000, { speak: withSound, speakDelay: 180 });
        if (withSound) {
          const ctx = getAudio();
          if (ctx) {
            if (ctx.state === "suspended") {
              void ctx.resume().then(() => playSpySound(ctx, "dodge"));
            } else {
              playSpySound(ctx, "dodge");
            }
          }
        }
      } else {
        s.vx = 0;
        s.moveEndsAt = now + 1750;
        s.settleUntil = s.moveEndsAt;
        s.barrelLife = 0.72;
        flashGlint();
        showQuote(line, 2400, { speak: withSound, speakDelay: 160 });
        if (withSound) {
          const ctx = getAudio();
          if (ctx) {
            if (ctx.state === "suspended") {
              void ctx.resume().then(() => playSpySound(ctx, "pose"));
            } else {
              playSpySound(ctx, "pose");
            }
          }
        }
      }
    },
    [flashGlint, openGunbarrel, showQuote]
  );

  useEffect(() => {
    const getFloorY = () => window.innerHeight - SPRITE_H - FLOOR_MARGIN;
    const s = stateRef.current;
    s.x = Math.max(
      24,
      Math.min(window.innerWidth * 0.14, window.innerWidth - SPRITE_W - 24)
    );
    s.y = getFloorY();
    s.nextMoveAt = performance.now() + 5500 + Math.random() * 4500;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let rafId = 0;
    let lastTime = performance.now();
    let pausedForTab = false;

    const applyVisuals = (now: number) => {
      const wrap = wrapperRef.current;
      const pivot = pivotRef.current;
      const body = bodyRef.current;
      const torso = torsoRef.current;
      const armL = armLRef.current;
      const armRGroup = armRGroupRef.current;
      const walther = waltherRef.current;
      const muzzle = muzzleRef.current;
      const legL = legLRef.current;
      const legR = legRRef.current;
      const shadow = shadowRef.current;
      const dust = dustRef.current;
      const barrel = barrelRef.current;
      if (!wrap || !pivot || !body) return;

      const floorY = getFloorY();
      const heightAboveFloor = Math.max(0, floorY - s.y);

      const bubble = quoteRef.current;
      if (bubble) {
        const bw = bubble.offsetWidth || 140;
        const centerX = s.x + SPRITE_W * 0.5;
        const clampedCenter = Math.max(
          bw * 0.5 + 10,
          Math.min(window.innerWidth - bw * 0.5 - 10, centerX)
        );
        bubble.style.transform = `translateX(calc(-50% + ${(
          clampedCenter - centerX
        ).toFixed(1)}px))`;
      }

      wrap.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(
        1
      )}px, 0)`;

      // Unflipped world-space rotation around exact grab point (drag) or center of mass (fall)
      pivot.style.transformOrigin = `${s.pivotX.toFixed(1)}px ${s.pivotY.toFixed(
        1
      )}px`;
      pivot.style.transform = `rotate(${s.rot.toFixed(2)}deg)`;

      const bobY =
        s.mode === "walk" && !reducedMotion
          ? -Math.abs(Math.sin(s.walkPhase)) * 3.2
          : 0;

      const crouchScale = Math.max(0.88, s.squashY - s.kneeDip * 0.0085);
      body.style.transform = `translateY(${(bobY + s.kneeDip * 0.32).toFixed(
        1
      )}px) scaleX(${(s.facing * (s.squashX + s.kneeDip * 0.003)).toFixed(
        3
      )}) scaleY(${crouchScale.toFixed(3)})`;

      if (torso) {
        const torsoBob =
          s.mode === "walk" && !reducedMotion
            ? Math.sin(s.walkPhase * 2) * 0.9
            : s.mode === "pause" || s.mode === "settle"
              ? Math.sin(now * 0.004) * 0.65
              : 0;
        torso.style.transform = `translateY(${torsoBob.toFixed(
          1
        )}px) rotate(${s.upperTilt.toFixed(1)}deg)`;
      }

      if (armL) armL.style.transform = `rotate(${s.armLAngle.toFixed(1)}deg)`;
      if (armRGroup) {
        armRGroup.style.transform = `rotate(${s.armRAngle.toFixed(1)}deg)`;
      }
      if (walther) {
        walther.style.opacity = `${s.gunAlpha.toFixed(3)}`;
      }
      if (muzzle) {
        muzzle.style.opacity = `${s.muzzleLife.toFixed(3)}`;
        const sc = 0.65 + s.muzzleLife * 1.05;
        muzzle.style.transform = `translate(-50%, -50%) scale(${sc.toFixed(3)})`;
      }
      if (legL) legL.style.transform = `rotate(${s.legLAngle.toFixed(1)}deg)`;
      if (legR) legR.style.transform = `rotate(${s.legRAngle.toFixed(1)}deg)`;

      if (shadow) {
        const ratio = Math.max(0.16, 1 - heightAboveFloor / 460);
        const rad = (s.rot * Math.PI) / 180;
        const dx = SPRITE_W * 0.5 - s.pivotX;
        const dy = SPRITE_H * 0.5 - s.pivotY;
        const worldCx = s.x + s.pivotX + dx * Math.cos(rad) - dy * Math.sin(rad);
        shadow.style.transform = `translate3d(${worldCx.toFixed(
          1
        )}px, ${(floorY + SPRITE_H - 1).toFixed(
          1
        )}px, 0) translateX(-50%) scaleX(${ratio.toFixed(3)})`;
        shadow.style.opacity = `${(0.36 * ratio).toFixed(3)}`;
      }

      if (dust) {
        if (s.dustLife > 0) {
          const p = 1 - s.dustLife;
          dust.style.opacity = `${(s.dustLife * 0.8).toFixed(3)}`;
          dust.style.transform = `translate3d(${s.dustX.toFixed(
            1
          )}px, ${s.dustY.toFixed(1)}px, 0) translate(-50%, -50%) scaleX(${(
            0.75 +
            p * 2.1
          ).toFixed(3)}) scaleY(${(0.45 + p * 0.5).toFixed(3)})`;
        } else {
          dust.style.opacity = "0";
        }
      }

      if (barrel) {
        const activeAlpha =
          s.barrelLife > 0 ? s.barrelLife : s.hovering ? 0.52 : 0;
        const spin = s.barrelLife > 0 ? (1 - s.barrelLife) * 180 : 0;
        const scale =
          s.barrelLife > 0
            ? 0.92 + Math.sin(Math.min(1, 1 - s.barrelLife) * Math.PI) * 0.28
            : s.hovering
              ? 0.98
              : 0.72;
        barrel.style.opacity = `${(activeAlpha * 0.92).toFixed(3)}`;
        barrel.style.transform = `translate3d(${(s.x + SPRITE_W / 2).toFixed(
          1
        )}px, ${(s.y + SPRITE_H * 0.44).toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)}) rotate(${spin.toFixed(
          1
        )}deg)`;
      }
    };

    const tick = (now: number) => {
      if (pausedForTab) return;
      const dt = Math.min(0.04, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      if (gunbarrelOpenRef.current) {
        rafId = window.requestAnimationFrame(tick);
        return;
      }

      const floorY = getFloorY();
      const maxX = Math.max(12, window.innerWidth - SPRITE_W - 12);

      // Ease subtle compression & knee-bend crouch back toward standing
      s.squashX += (1 - s.squashX) * Math.min(1, dt * 15);
      s.squashY += (1 - s.squashY) * Math.min(1, dt * 15);
      s.kneeDip += (0 - s.kneeDip) * Math.min(1, dt * 12);
      s.kneeSpread += (0 - s.kneeSpread) * Math.min(1, dt * 11);

      if (s.dustLife > 0) s.dustLife = Math.max(0, s.dustLife - dt * 2.5);
      if (s.barrelLife > 0) s.barrelLife = Math.max(0, s.barrelLife - dt * 0.7);
      if (s.muzzleLife > 0) s.muzzleLife = Math.max(0, s.muzzleLife - dt * 6.5);

      const showGun =
        s.mode === "settle" &&
        (s.move === "gunbarrel" || s.move === "pose" || s.move === "dodge");
      s.gunAlpha += ((showGun ? 1 : 0) - s.gunAlpha) * Math.min(1, dt * 16);

      let targetLegL = 0;
      let targetLegR = 0;
      let targetArmL = 0;
      let targetArmR = 0;
      let targetUpperTilt = 0;

      if (s.mode === "drag") {
        // Track cursor directly at the exact grab point
        const nextX = Math.max(
          12 - s.pivotX,
          Math.min(window.innerWidth - 12 - s.pivotX, s.targetPtrX - s.pivotX)
        );
        const nextY = Math.max(
          12 - s.pivotY,
          Math.min(
            window.innerHeight - FLOOR_MARGIN - s.pivotY,
            s.targetPtrY - s.pivotY
          )
        );
        const instVx = (nextX - s.x) / dt;
        const instVy = (nextY - s.y) / dt;
        s.x = nextX;
        s.y = nextY;

        // Smooth velocity and acceleration so pendulum swing has real weight
        const velBlend = 1 - Math.exp(-dt * 24);
        s.smoothVx += (instVx - s.smoothVx) * velBlend;
        s.smoothVy += (instVy - s.smoothVy) * velBlend;
        const rawAx = Math.max(
          -4800,
          Math.min(4800, (s.smoothVx - s.prevVx) / dt)
        );
        const rawAy = Math.max(
          -4800,
          Math.min(4800, (s.smoothVy - s.prevVy) / dt)
        );
        const accBlend = 1 - Math.exp(-dt * 16);
        s.smoothAx += (rawAx - s.smoothAx) * accBlend;
        s.smoothAy += (rawAy - s.smoothAy) * accBlend;
        s.prevVx = s.smoothVx;
        s.prevVy = s.smoothVy;

        // True damped pendulum equation hanging from exact grab point
        const ry = SPRITE_H * 0.54 - s.pivotY;
        const L = Math.max(30, Math.abs(ry) + 12);
        const sign = ry >= -6 ? 1 : -0.55;
        const theta = (s.rot * Math.PI) / 180;
        const alpha =
          (-1180 * Math.sin(theta) +
            s.smoothAx * 0.48 * sign * Math.cos(theta) +
            s.smoothAy * 0.08 * Math.sin(theta)) /
            L -
          5.2 * s.omega;
        s.omega += alpha * dt;
        s.omega = Math.max(-14, Math.min(14, s.omega));
        const nextRot = s.rot + ((s.omega * 180) / Math.PI) * dt;
        if (nextRot > 74) {
          s.rot = 74;
          s.omega *= -0.2;
        } else if (nextRot < -74) {
          s.rot = -74;
          s.omega *= -0.2;
        } else {
          s.rot = nextRot;
        }

        // Limbs hang straight toward world gravity and trail inertia (zero fake jitter)
        const gravLocal = -s.rot * s.facing;
        const dragLag = Math.max(-18, Math.min(18, -s.smoothVx * 0.02 * s.facing));
        const speedSpread = Math.min(14, Math.abs(s.smoothVx) * 0.015);
        targetArmL = Math.max(-44, Math.min(44, gravLocal * 0.72 + dragLag + speedSpread + 6));
        targetArmR = Math.max(-44, Math.min(44, gravLocal * 0.72 + dragLag - speedSpread - 6));
        targetLegL = Math.max(-22, Math.min(22, gravLocal * 0.35 + dragLag * 0.6 + 4));
        targetLegR = Math.max(-22, Math.min(22, gravLocal * 0.35 + dragLag * 0.6 - 4));
        targetUpperTilt = Math.max(-8, Math.min(8, -s.omega * 1.4 * s.facing));
      } else if (s.mode === "fall") {
        // Real gravity projectile + subtle air resistance + angular momentum
        s.vy += GRAVITY * dt;
        s.vx *= Math.pow(0.86, dt);
        s.vy *= Math.pow(0.96, dt);
        s.rotVel *= Math.pow(0.58, dt);

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.rot += s.rotVel * dt;

        // Wall collision with realistic momentum & spin transfer
        if (s.x < 12) {
          s.x = 12;
          const impactX = Math.abs(s.vx);
          s.vx = impactX * 0.55;
          s.vy *= 0.86;
          s.rotVel = -s.rotVel * 0.42 - s.vy * 0.08;
          s.facing = 1;
          if (impactX > 160) {
            s.dustX = 16;
            s.dustY = s.y + SPRITE_H * 0.5;
            s.dustLife = 0.75;
            const ctx = audioCtxRef.current;
            if (ctx) playSpySound(ctx, "land", Math.min(0.8, impactX / 1100));
          }
        } else if (s.x > maxX) {
          s.x = maxX;
          const impactX = Math.abs(s.vx);
          s.vx = -impactX * 0.55;
          s.vy *= 0.86;
          s.rotVel = -s.rotVel * 0.42 + s.vy * 0.08;
          s.facing = -1;
          if (impactX > 160) {
            s.dustX = maxX + SPRITE_W - 4;
            s.dustY = s.y + SPRITE_H * 0.5;
            s.dustLife = 0.75;
            const ctx = audioCtxRef.current;
            if (ctx) playSpySound(ctx, "land", Math.min(0.8, impactX / 1100));
          }
        }

        // Ceiling collision
        if (s.y < 12) {
          s.y = 12;
          const impactY = Math.abs(s.vy);
          s.vy = impactY * 0.35;
          s.rotVel *= 0.6;
          if (impactY > 200) {
            s.dustX = s.x + SPRITE_W / 2;
            s.dustY = 14;
            s.dustLife = 0.65;
          }
        }

        // Slowly right himself mid-air when gently dropped (small horizontal throw)
        if (Math.abs(s.vx) < 220 && Math.abs(s.rotVel) < 90) {
          const normRot = ((s.rot + 540) % 360) - 180;
          s.rot = normRot;
          s.rotVel += -normRot * 14 * dt;
          s.rotVel *= Math.pow(0.25, dt);
        }

        // Air resistance lifts arms smoothly upward as fall speed increases
        const airLift = Math.max(-24, Math.min(52, s.vy * 0.055));
        const tiltLag = Math.max(-22, Math.min(22, -s.vx * 0.018 * s.facing));
        targetArmL = airLift + tiltLag + 10;
        targetArmR = -(airLift + tiltLag * 0.6) - 10;
        const brace = Math.min(14, Math.max(0, s.vy * 0.016));
        targetLegL = -brace;
        targetLegR = brace * 0.75;
        targetUpperTilt = Math.max(-10, Math.min(10, -s.vx * 0.012 * s.facing));

        // Floor impact scaled realistically to speed (knee bend absorption, NOT jelly squash)
        if (s.y >= floorY) {
          const impact = Math.abs(s.vy);
          s.y = floorY;

          // Normalize rotation so he always recovers upright cleanly
          s.rot = ((s.rot + 540) % 360) - 180;
          s.rot *= 0.35;
          s.rotVel = s.vx * 0.06;

          const impactRatio = Math.min(1, impact / 1200);
          s.kneeDip = Math.max(s.kneeDip, 2.5 + impactRatio * 9.5);
          s.kneeSpread = 5 + impactRatio * 14;
          s.squashY = 1 - impactRatio * 0.045;
          s.squashX = 1 + impactRatio * 0.045;

          s.armLVel += Math.min(180, impact * 0.2);
          s.armRVel -= Math.min(180, impact * 0.2);

          if (impact > 190) {
            s.dustX = s.x + SPRITE_W / 2;
            s.dustY = floorY + SPRITE_H - 2;
            s.dustLife = Math.min(1, 0.35 + impactRatio * 0.65);
            const ctx = audioCtxRef.current;
            if (ctx) playSpySound(ctx, "land", impact / 1200);
          }

          if (impact > 310) {
            // Subtle, realistic weight bounce (not a rubber ball)
            const restitution = impact > 760 ? 0.3 : 0.22;
            s.vy = -impact * restitution;
            s.vx *= 0.76;
          } else {
            s.vy = 0;
            s.rotVel = 0;
            s.pivotX = SPRITE_W * 0.5;
            s.pivotY = SPRITE_H * 0.5;
            s.mode = "settle";
            s.move = null;
            s.settleUntil = now + (Math.abs(s.vx) > 220 ? 1250 : 900);
            const line = pickRandom(LAND_QUOTES, quoteIdxRef.current);
            quoteIdxRef.current += 1;
            showQuote(line, 2200, { speak: true, speakDelay: 100 });
          }
        }
      } else if (s.mode === "settle") {
        s.rot += (0 - s.rot) * Math.min(1, dt * 14);
        s.y = floorY;

        if (s.kneeSpread > 0.2) {
          targetLegL = -s.kneeSpread;
          targetLegR = s.kneeSpread;
        }

        const moveElapsed = now - s.moveStartedAt;
        if (s.move === "gunbarrel") {
          targetArmR = -88; // Walther PPK aimed dead horizontal!
          targetArmL = 10;
          targetLegL = -6;
          targetLegR = 6;
          targetUpperTilt = -2;

          if (!s.shotFired && moveElapsed >= 260) {
            s.shotFired = true;
            s.muzzleLife = 1;
            s.armRVel = -190;
            s.upperTilt = -6;
            s.kneeDip = 1.5;
          }
        } else if (s.move === "coat") {
          const tug = Math.sin(moveElapsed * 0.015) > 0 ? 1 : -1;
          targetArmL = -16 + tug * 6;
          targetArmR = 16 - tug * 6;
          targetUpperTilt = tug * 2;
        } else if (s.move === "pose") {
          // Iconic shoulder-angled Bond pose with Walther PPK raised!
          targetArmR = -115;
          targetArmL = 8;
          targetLegL = -5;
          targetLegR = 7;
          targetUpperTilt = -3.5;
        } else if (s.move === "dodge") {
          // Low tactical crouch dash holding the Walther PPK forward
          s.kneeDip = moveElapsed < 480 ? 7 : 0;
          targetArmR = -84;
          targetArmL = 26;
          targetLegL = -22;
          targetLegR = 18;
          targetUpperTilt = 8;
        }

        if (Math.abs(s.vx) > 8) {
          const nextX = s.x + s.vx * dt;
          if (nextX <= 12) {
            s.x = 12;
            s.vx = -s.vx * 0.25;
            s.facing = 1;
          } else if (nextX >= maxX) {
            s.x = maxX;
            s.vx = -s.vx * 0.25;
            s.facing = -1;
          } else {
            s.x = nextX;
          }
          // Real Coulomb + viscous floor skid friction
          const fric = 680 * dt;
          if (Math.abs(s.vx) <= fric) s.vx = 0;
          else s.vx -= Math.sign(s.vx) * fric;
          s.vx *= Math.pow(0.18, dt);
          if (s.move !== "dodge") {
            targetUpperTilt = -s.facing * Math.min(12, Math.abs(s.vx) * 0.024);
          }
          if (Math.abs(s.vx) > 80 && s.dustLife <= 0.25) {
            s.dustX = s.x + SPRITE_W / 2;
            s.dustY = floorY + SPRITE_H - 2;
            s.dustLife = 0.55;
          }
        } else {
          s.vx = 0;
        }

        if (now >= s.settleUntil) {
          s.mode = "walk";
          s.move = null;
          s.nextMoveAt = now + 5500 + Math.random() * 4500;
        }
      } else if (s.mode === "pause") {
        s.rot += (0 - s.rot) * Math.min(1, dt * 12);
        s.y = floorY;
        if (s.hovering) {
          s.facing = s.cursorX >= s.x + SPRITE_W / 2 ? 1 : -1;
          targetArmL = 8;
          targetArmR = -16;
        } else if (now >= s.settleUntil) {
          s.mode = "walk";
          s.nextMoveAt = now + 5500 + Math.random() * 4500;
        }
      } else {
        s.rot += (0 - s.rot) * Math.min(1, dt * 10);
        s.y = floorY;

        if (s.hovering) {
          s.mode = "pause";
          s.facing = s.cursorX >= s.x + SPRITE_W / 2 ? 1 : -1;
        } else if (!reducedMotion) {
          s.x += s.facing * WALK_SPEED * dt;
          s.walkPhase += dt * 7.6;
          if (s.x >= maxX) {
            s.x = maxX;
            s.facing = -1;
          } else if (s.x <= 12) {
            s.x = 12;
            s.facing = 1;
          }

          if (now >= s.nextMoveAt) {
            // Skip full-screen gunbarrel during silent patrol
            const patrolMoves: BondMove[] = ["coat", "pose", "dodge"];
            const pick = patrolMoves[moveIdxRef.current % patrolMoves.length];
            moveIdxRef.current += 1;
            startBondMove(pick, false);
          }

          const stride = Math.sin(s.walkPhase) * 14;
          targetLegL = stride;
          targetLegR = -stride;
          targetArmL = -stride * 0.55;
          targetArmR = stride * 0.5;
          targetUpperTilt = 1.8 + Math.sin(s.walkPhase) * 1.2;
        }
      }

      const stiffness = s.mode === "drag" ? 95 : 150;
      const damping = s.mode === "drag" ? 13 : 18;

      const accL =
        (targetArmL - s.armLAngle) * stiffness - s.armLVel * damping;
      s.armLVel += accL * dt;
      s.armLAngle += s.armLVel * dt;

      const accR =
        (targetArmR - s.armRAngle) * stiffness - s.armRVel * damping;
      s.armRVel += accR * dt;
      s.armRAngle += s.armRVel * dt;

      const rigEase = Math.min(1, dt * 16);
      s.legLAngle += (targetLegL - s.legLAngle) * rigEase;
      s.legRAngle += (targetLegR - s.legRAngle) * rigEase;
      s.upperTilt += (targetUpperTilt - s.upperTilt) * rigEase;

      applyVisuals(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleGlobalMove = (e: PointerEvent) => {
      s.cursorX = e.clientX;
    };

    const handleFirstInteraction = () => {
      hasInteractedRef.current = true;
    };

    const loadVoices = () => {
      if (!("speechSynthesis" in window)) return;
      voiceRef.current = pickBritishMaleVoice(
        window.speechSynthesis.getVoices()
      );
    };
    loadVoices();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    }

    const handleVisibility = () => {
      if (document.hidden) {
        pausedForTab = true;
        stopSpeech();
        window.cancelAnimationFrame(rafId);
      } else {
        pausedForTab = false;
        lastTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handleResize = () => {
      const floorY = getFloorY();
      const maxX = Math.max(12, window.innerWidth - SPRITE_W - 12);
      s.x = Math.min(maxX, Math.max(12, s.x));
      if (s.mode === "walk" || s.mode === "pause" || s.mode === "settle") {
        s.y = floorY;
      } else if (s.y > floorY) {
        s.y = floorY;
      }
      applyVisuals(performance.now());
    };

    applyVisuals(performance.now());
    rafId = window.requestAnimationFrame(tick);
    window.addEventListener("pointermove", handleGlobalMove, { passive: true });
    window.addEventListener("pointerdown", handleFirstInteraction, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", handleFirstInteraction, {
      passive: true,
      once: true,
    });
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleGlobalMove);
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", handleResize);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
      }
      if (quoteTimerRef.current !== null) {
        window.clearTimeout(quoteTimerRef.current);
      }
      if (speakTimerRef.current !== null) {
        window.clearTimeout(speakTimerRef.current);
      }
      if (glintTimerRef.current !== null) {
        window.clearTimeout(glintTimerRef.current);
      }
      stopSpeech();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [showQuote, startBondMove]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    hasInteractedRef.current = true;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = stateRef.current;
    const now = performance.now();

    // Grab exact local pixel inside his 40×108 box so he hangs from your cursor
    const grabX = Math.max(4, Math.min(SPRITE_W - 4, e.clientX - s.x));
    const grabY = Math.max(4, Math.min(SPRITE_H - 8, e.clientY - s.y));

    s.mode = "drag";
    s.move = null;
    s.pivotX = grabX;
    s.pivotY = grabY;
    s.omega = 0;
    s.rotVel = 0;
    s.vx = 0;
    s.vy = 0;
    s.prevVx = 0;
    s.prevVy = 0;
    s.smoothVx = 0;
    s.smoothVy = 0;
    s.smoothAx = 0;
    s.smoothAy = 0;
    s.kneeDip = 0;
    s.kneeSpread = 0;
    s.squashX = 1;
    s.squashY = 1;
    s.targetPtrX = e.clientX;
    s.targetPtrY = e.clientY;
    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.lastPointerT = now;
    s.samples = [{ x: e.clientX, y: e.clientY, t: now }];
    s.movedDistance = 0;
    speechIdRef.current += 1;
    if (speakTimerRef.current !== null) {
      window.clearTimeout(speakTimerRef.current);
      speakTimerRef.current = null;
    }
    stopSpeech();
    setDragging(true);
    setQuote(null);
    const ctx = getAudio();
    if (ctx) {
      if (ctx.state === "suspended") {
        void ctx.resume().then(() => playSpySound(ctx, "grab"));
      } else {
        playSpySound(ctx, "grab");
      }
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (s.mode !== "drag") return;

    const now = performance.now();
    const dx = e.clientX - s.lastPointerX;
    const dy = e.clientY - s.lastPointerY;

    s.movedDistance += Math.hypot(dx, dy);
    s.targetPtrX = e.clientX;
    s.targetPtrY = e.clientY;
    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.lastPointerT = now;

    // Keep rolling ~100ms pointer history for smooth, accurate throw velocity
    s.samples.push({ x: e.clientX, y: e.clientY, t: now });
    while (s.samples.length > 2 && now - s.samples[0].t > 110) {
      s.samples.shift();
    }
    if (s.samples.length > 14) {
      s.samples.shift();
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (s.mode !== "drag") return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);

    const now = performance.now();
    const floorY = window.innerHeight - SPRITE_H - FLOOR_MARGIN;

    // Jump-free pivot handoff from grab point back to center of mass (W/2, H/2)
    const rad = (s.rot * Math.PI) / 180;
    const dxP = SPRITE_W * 0.5 - s.pivotX;
    const dyP = SPRITE_H * 0.5 - s.pivotY;
    const worldCx = s.x + s.pivotX + dxP * Math.cos(rad) - dyP * Math.sin(rad);
    const worldCy = s.y + s.pivotY + dxP * Math.sin(rad) + dyP * Math.cos(rad);
    const prevRy = SPRITE_H * 0.54 - s.pivotY;
    s.pivotX = SPRITE_W * 0.5;
    s.pivotY = SPRITE_H * 0.5;
    s.x = worldCx - SPRITE_W * 0.5;
    s.y = Math.min(floorY, worldCy - SPRITE_H * 0.5);

    if (s.movedDistance < 6 && s.y >= floorY - 6) {
      s.rot = 0;
      s.omega = 0;
      s.rotVel = 0;
      const next = MOVE_ORDER[moveIdxRef.current % MOVE_ORDER.length];
      moveIdxRef.current += 1;
      startBondMove(next, true);
      return;
    }

    // Compute accurate throw velocity from rolling pointer history
    const oldest = s.samples[0];
    const newest = s.samples[s.samples.length - 1];
    let throwVx = 0;
    let throwVy = 0;
    if (oldest && newest && now - newest.t <= 75) {
      const span = (newest.t - oldest.t) * 0.001;
      if (span >= 0.008) {
        throwVx = (newest.x - oldest.x) / span;
        throwVy = (newest.y - oldest.y) / span;
      }
    }
    if (Math.hypot(throwVx, throwVy) < 40) {
      throwVx = 0;
      throwVy = 0;
    }

    // Blend in tangential velocity of the pendulum swing
    const effectiveL = Math.max(24, Math.abs(prevRy));
    const tangentialX = -s.omega * effectiveL * Math.cos(rad) * 0.45;
    const tangentialY = -s.omega * effectiveL * Math.sin(rad) * 0.45;

    s.vx = Math.max(-MAX_THROW_VX, Math.min(MAX_THROW_VX, throwVx + tangentialX));
    s.vy = Math.max(-MAX_THROW_VY, Math.min(MAX_THROW_VY, throwVy + tangentialY));
    s.rotVel =
      (s.omega * 180) / Math.PI * 0.6 +
      (Math.abs(s.vx) > 260 ? s.vx * 0.34 : 0);
    s.omega = 0;
    s.samples = [];
    s.mode = "fall";
  };

  const imgBase =
    "pointer-events-none absolute inset-0 h-full w-full select-none object-contain will-change-transform";

  return (
    <>
      {/* Classic rifled 007 gunbarrel aperture behind sprite */}
      <div
        ref={barrelRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-10 h-32 w-32 rounded-full border-2 border-neutral-500/45 bg-[repeating-conic-gradient(from_0deg,rgba(15,23,42,0.16)_0deg_15deg,rgba(255,255,255,0.22)_15deg_30deg)] shadow-[inset_0_0_24px_rgba(220,38,38,0.22)] transition-opacity duration-200 dark:border-white/30 dark:bg-[repeating-conic-gradient(from_0deg,rgba(255,255,255,0.12)_0deg_15deg,rgba(0,0,0,0.45)_15deg_30deg)]"
        style={{ opacity: 0 }}
      />

      {/* Dynamic ground shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className={`pointer-events-none fixed top-0 left-0 z-20 h-2.5 w-12 rounded-full bg-black/50 blur-[2px] dark:bg-white/25 ${
          gunbarrelOpen ? "opacity-0!" : ""
        }`}
        style={{ opacity: 0.25 }}
      />

      {/* Landing dust puff ring */}
      <div
        ref={dustRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-20 h-3 w-12 rounded-full border border-neutral-400/80 bg-neutral-300/40 dark:border-neutral-500/70 dark:bg-neutral-400/20"
        style={{ opacity: 0 }}
      />

      {/* Draggable articulated 007 sprite (40×108px) */}
      <div
        ref={wrapperRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerEnter={() => {
          const s = stateRef.current;
          s.hovering = true;
          setHovering(true);
          if (s.mode === "walk" && !quote) {
            const line = pickRandom(HOVER_QUOTES, hoverIdxRef.current);
            hoverIdxRef.current += 1;
            showQuote(line, 2200, { speak: true });
          }
        }}
        onPointerLeave={() => {
          stateRef.current.hovering = false;
          setHovering(false);
        }}
        role="button"
        tabIndex={0}
        onDoubleClick={(e) => {
          e.preventDefault();
          openGunbarrel();
        }}
        onKeyDown={(e) => {
          if (e.key === "g" || e.key === "G") {
            e.preventDefault();
            openGunbarrel();
            return;
          }
          if (e.key === "Enter" || e.key === " ") {
            hasInteractedRef.current = true;
            e.preventDefault();
            const next = MOVE_ORDER[moveIdxRef.current % MOVE_ORDER.length];
            moveIdxRef.current += 1;
            startBondMove(next, true);
          }
        }}
        aria-label="Interactive 007 secret agent sprite — click for gunbarrel scene, coat adjust, Bond pose, or tactical dodge; double-click or press G for gunbarrel; grab and drop anywhere"
        title="Click for 007 moves (gunbarrel, coat, pose, dodge), double-click for gunbarrel, or grab & drop!"
        className={`pointer-events-auto fixed top-0 left-0 z-30 select-none touch-none focus-visible:outline-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        } ${gunbarrelOpen ? "opacity-0 pointer-events-none" : ""}`}
        style={{ width: SPRITE_W, height: SPRITE_H }}
      >
        {hovering && !quote && !dragging && (
          <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded-full border border-neutral-300 bg-white/95 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-widest text-neutral-900 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/95 dark:text-white">
            007
          </div>
        )}

        {quote && (
          <div
            ref={quoteRef}
            className="font-handwritten pointer-events-none absolute -top-9 left-1/2 whitespace-nowrap rounded-md border border-neutral-300 bg-white px-2.5 py-0.5 text-base leading-tight font-semibold text-neutral-900 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100"
            style={{ transform: "translateX(-50%)" }}
          >
            {quote}
          </div>
        )}

        {glint && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-7 right-0 z-40 h-2.5 w-2.5 animate-ping rounded-full bg-amber-300/80"
          />
        )}

        <div
          ref={pivotRef}
          className="relative will-change-transform"
          style={{ width: SPRITE_W, height: SPRITE_H }}
        >
          <div
            ref={bodyRef}
            className="relative origin-bottom drop-shadow-[0_1px_2px_rgba(0,0,0,0.18)] will-change-transform dark:drop-shadow-[0_0_5px_rgba(255,255,255,0.22)]"
            style={{ width: SPRITE_W, height: SPRITE_H }}
          >
          {/* Left leg (back) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={legLRef}
            src="/agent-leg-l.png"
            alt=""
            draggable={false}
            aria-hidden="true"
            className={imgBase}
            style={{ transformOrigin: "38.8% 61.8%" }}
          />

          {/* Right leg (front) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={legRRef}
            src="/agent-leg-r.png"
            alt=""
            draggable={false}
            aria-hidden="true"
            className={imgBase}
            style={{ transformOrigin: "67.1% 61.8%" }}
          />

          {/* Upper body group */}
          <div
            ref={torsoRef}
            className="pointer-events-none absolute inset-0 will-change-transform"
            style={{ transformOrigin: "52.9% 61.8%" }}
          >
            {/* Torso & head */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/agent-torso.png?v=3"
              alt="Secret agent sprite"
              draggable={false}
              className={imgBase}
            />

            {/* Left arm (front so full palm & thumb stay crisp) */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              ref={armLRef}
              src="/agent-arm-l.png?v=2"
              alt=""
              draggable={false}
              aria-hidden="true"
              className={imgBase}
              style={{ transformOrigin: "20.0% 29.5%" }}
            />

            {/* Right arm + Walther PPK parented together so grip stays locked at any angle */}
            <div
              ref={armRGroupRef}
              className="pointer-events-none absolute inset-0 will-change-transform"
              style={{ transformOrigin: "82.4% 29.5%" }}
            >
              {/* Walther PPK (behind fingers so palm naturally wraps the grip) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                ref={waltherRef}
                src="/agent-walther.png?v=1"
                alt=""
                draggable={false}
                aria-hidden="true"
                className={imgBase}
                style={{ opacity: 0 }}
              />

              {/* Muzzle flash locked right to the suppressor tip */}
              <div
                ref={muzzleRef}
                aria-hidden="true"
                className="pointer-events-none absolute h-6 w-6 rounded-full bg-[radial-gradient(circle,#fffbeb_0%,#fbbf24_42%,rgba(239,68,68,0.65)_68%,transparent_75%)] blur-[0.5px]"
                style={{ left: "83.5%", top: "75.5%", opacity: 0 }}
              />

              {/* Right arm (front) */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/agent-arm-r.png?v=3"
                alt=""
                draggable={false}
                aria-hidden="true"
                className={imgBase}
              />
            </div>
          </div>
          </div>
        </div>
      </div>

      <GunbarrelScene
        open={gunbarrelOpen}
        onComplete={closeGunbarrel}
        onSpeak={handleGunbarrelSpeak}
      />
    </>
  );
}