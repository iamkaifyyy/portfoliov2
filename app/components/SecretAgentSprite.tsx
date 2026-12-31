"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const SPRITE_H = 108;
const SPRITE_W = 40; // 85x228 aspect ratio * 108px height
const FLOOR_MARGIN = 6;
const GRAVITY = 1950;
const BOUNCE = 0.46;
const WALK_SPEED = 56;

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

export default function SecretAgentSprite() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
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
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [quote, setQuote] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [glint, setGlint] = useState(false);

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
    rot: number;
    legLAngle: number;
    legRAngle: number;
    armLAngle: number;
    armRAngle: number;
    armLVel: number;
    armRVel: number;
    upperTilt: number;
    prevVx: number;
    prevVy: number;
    nextMoveAt: number;
    settleUntil: number;
    dragOffsetX: number;
    dragOffsetY: number;
    lastPointerX: number;
    lastPointerY: number;
    lastPointerT: number;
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
    rot: 0,
    legLAngle: 0,
    legRAngle: 0,
    armLAngle: 0,
    armRAngle: 0,
    armLVel: 0,
    armRVel: 0,
    upperTilt: 0,
    prevVx: 0,
    prevVy: 0,
    nextMoveAt: 0,
    settleUntil: 0,
    dragOffsetX: 0,
    dragOffsetY: 0,
    lastPointerX: 0,
    lastPointerY: 0,
    lastPointerT: 0,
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
  const quoteIdxRef = useRef(0);
  const moveIdxRef = useRef(0);
  const glintTimerRef = useRef<number | null>(null);
  const hoverIdxRef = useRef(0);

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

  const showQuote = useCallback((text: string, duration = 2000) => {
    setQuote(text);
    if (quoteTimerRef.current !== null) {
      window.clearTimeout(quoteTimerRef.current);
    }
    quoteTimerRef.current = window.setTimeout(() => {
      setQuote(null);
    }, duration);
  }, []);

  const flashGlint = useCallback(() => {
    setGlint(true);
    if (glintTimerRef.current !== null) {
      window.clearTimeout(glintTimerRef.current);
    }
    glintTimerRef.current = window.setTimeout(() => setGlint(false), 900);
  }, []);

  const startBondMove = useCallback(
    (move: BondMove, withSound: boolean) => {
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
        showQuote(line, 2000);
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
        showQuote(line, 1800);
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
        showQuote(line, 1600);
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
        showQuote(line, 2100);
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
    [flashGlint, showQuote]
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
      if (!wrap || !body) return;

      const floorY = getFloorY();
      const heightAboveFloor = Math.max(0, floorY - s.y);

      wrap.style.transform = `translate3d(${s.x.toFixed(1)}px, ${s.y.toFixed(
        1
      )}px, 0)`;

      const bobY =
        s.mode === "walk" && !reducedMotion
          ? -Math.abs(Math.sin(s.walkPhase)) * 4
          : 0;

      body.style.transform = `translateY(${bobY.toFixed(1)}px) rotate(${s.rot.toFixed(
        1
      )}deg) scaleX(${(s.facing * s.squashX).toFixed(3)}) scaleY(${s.squashY.toFixed(
        3
      )})`;

      if (torso) {
        const torsoBob =
          s.mode === "walk" && !reducedMotion
            ? Math.sin(s.walkPhase * 2) * 1.1
            : s.mode === "pause" || s.mode === "settle"
              ? Math.sin(now * 0.004) * 0.7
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
        const ratio = Math.max(0.18, 1 - heightAboveFloor / 440);
        shadow.style.transform = `translate3d(${(s.x + SPRITE_W / 2).toFixed(
          1
        )}px, ${(floorY + SPRITE_H - 1).toFixed(
          1
        )}px, 0) translateX(-50%) scaleX(${ratio.toFixed(3)})`;
        shadow.style.opacity = `${(0.34 * ratio).toFixed(3)}`;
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
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const floorY = getFloorY();
      const maxX = Math.max(12, window.innerWidth - SPRITE_W - 12);

      s.squashX += (1 - s.squashX) * Math.min(1, dt * 13);
      s.squashY += (1 - s.squashY) * Math.min(1, dt * 13);

      if (s.dustLife > 0) s.dustLife = Math.max(0, s.dustLife - dt * 2.6);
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
        const ax = (s.vx - s.prevVx) / dt;
        const ay = (s.vy - s.prevVy) / dt;
        s.prevVx = s.vx;
        s.prevVy = s.vy;

        const targetRot = Math.max(-24, Math.min(24, -s.vx * 0.025));
        s.rot += (targetRot - s.rot) * Math.min(1, dt * 12);
        s.vx *= Math.pow(0.08, dt);

        const kick = Math.sin(now * 0.011) * 9;
        const swing = Math.max(-14, Math.min(14, -s.vx * 0.018));
        targetLegL = swing + kick;
        targetLegR = swing - kick;
        targetUpperTilt = -1.5;

        const liftUp = Math.min(48, Math.max(18, -ay * 0.008 + 26));
        const whip = Math.max(-24, Math.min(24, -ax * 0.005 - s.vx * 0.025));
        const flail = Math.sin(now * 0.012) * 10;
        targetArmL = liftUp + whip + flail;
        targetArmR = -liftUp + whip - flail;
      } else if (s.mode === "fall") {
        s.vy += GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const targetRot = Math.max(-16, Math.min(16, s.vx * 0.025));
        s.rot += (targetRot - s.rot) * Math.min(1, dt * 10);

        if (s.x < 12) {
          s.x = 12;
          s.vx = Math.abs(s.vx) * 0.65;
          s.facing = 1;
          s.dustX = 18;
          s.dustY = s.y + SPRITE_H * 0.5;
          s.dustLife = 0.65;
        } else if (s.x > maxX) {
          s.x = maxX;
          s.vx = -Math.abs(s.vx) * 0.65;
          s.facing = -1;
          s.dustX = maxX + SPRITE_W - 6;
          s.dustY = s.y + SPRITE_H * 0.5;
          s.dustLife = 0.65;
        }

        if (s.y < 12) {
          s.y = 12;
          s.vy = Math.abs(s.vy) * 0.35;
        }

        const speedStretch = Math.min(0.14, Math.abs(s.vy) / 4200);
        s.squashX = 1 - speedStretch * 0.5;
        s.squashY = 1 + speedStretch;

        const fallRatio = Math.min(1, Math.hypot(s.vx, s.vy) / 900);
        const legWave = Math.sin(now * 0.016) * (10 + fallRatio * 12);
        targetLegL = legWave;
        targetLegR = -legWave;
        targetUpperTilt = Math.sin(now * 0.012) * 3;

        const armSwirl = 22 + fallRatio * 34;
        targetArmL = armSwirl + Math.sin(now * 0.015) * 26;
        targetArmR = -armSwirl + Math.cos(now * 0.015) * 26;

        if (s.y >= floorY) {
          const impact = Math.abs(s.vy);
          s.y = floorY;
          s.rot *= 0.2;

          const squashAmt = Math.min(0.28, impact / 1850);
          s.squashX = 1 + squashAmt * 0.85;
          s.squashY = 1 - squashAmt;

          s.armLVel = Math.min(200, impact * 0.22);
          s.armRVel = -Math.min(200, impact * 0.22);

          if (impact > 220) {
            s.dustX = s.x + SPRITE_W / 2;
            s.dustY = floorY + SPRITE_H - 2;
            s.dustLife = 1;
            const ctx = audioCtxRef.current;
            if (ctx) playSpySound(ctx, "land", impact / 1200);
          }

          if (impact > 200) {
            s.vy = -impact * BOUNCE;
            s.vx *= 0.78;
          } else {
            s.vy = 0;
            s.rot = 0;
            s.mode = "settle";
            s.move = null;
            s.settleUntil = now + 1000;
            const line = pickRandom(LAND_QUOTES, quoteIdxRef.current);
            quoteIdxRef.current += 1;
            showQuote(line, 1900);
          }
        }
      } else if (s.mode === "settle") {
        s.rot += (0 - s.rot) * Math.min(1, dt * 14);
        s.y = floorY;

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
            s.squashX = 1.06;
            s.squashY = 0.95;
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
          const crouch = moveElapsed < 480 ? 0.14 : 0;
          s.squashY = 1 - crouch;
          s.squashX = 1 + crouch * 0.6;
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
            s.vx = 0;
            s.facing = 1;
          } else if (nextX >= maxX) {
            s.x = maxX;
            s.vx = 0;
            s.facing = -1;
          } else {
            s.x = nextX;
          }
          s.vx *= Math.pow(0.035, dt);
          if (s.move !== "dodge") {
            targetUpperTilt = -s.facing * Math.min(10, Math.abs(s.vx) * 0.02);
          }
          if (Math.random() < 0.35 && s.dustLife <= 0.2) {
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
            const pick = MOVE_ORDER[moveIdxRef.current % MOVE_ORDER.length];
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

      const stiffness = s.mode === "drag" ? 110 : 150;
      const damping = s.mode === "drag" ? 14 : 18;

      const accL =
        (targetArmL - s.armLAngle) * stiffness - s.armLVel * damping;
      s.armLVel += accL * dt;
      s.armLAngle += s.armLVel * dt;

      const accR =
        (targetArmR - s.armRAngle) * stiffness - s.armRVel * damping;
      s.armRVel += accR * dt;
      s.armRAngle += s.armRVel * dt;

      const rigEase = Math.min(1, dt * 18);
      s.legLAngle += (targetLegL - s.legLAngle) * rigEase;
      s.legRAngle += (targetLegR - s.legRAngle) * rigEase;
      s.upperTilt += (targetUpperTilt - s.upperTilt) * rigEase;

      applyVisuals(now);
      rafId = window.requestAnimationFrame(tick);
    };

    const handleGlobalMove = (e: PointerEvent) => {
      s.cursorX = e.clientX;
    };

    const handleVisibility = () => {
      if (document.hidden) {
        pausedForTab = true;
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
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("resize", handleResize);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", handleGlobalMove);
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("resize", handleResize);
      if (quoteTimerRef.current !== null) {
        window.clearTimeout(quoteTimerRef.current);
      }
      if (glintTimerRef.current !== null) {
        window.clearTimeout(glintTimerRef.current);
      }
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
        audioCtxRef.current = null;
      }
    };
  }, [showQuote, startBondMove]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const s = stateRef.current;
    s.mode = "drag";
    s.move = null;
    s.vx = 0;
    s.vy = 0;
    s.prevVx = 0;
    s.prevVy = 0;
    s.squashX = 0.91;
    s.squashY = 1.1;
    s.dragOffsetX = e.clientX - s.x;
    s.dragOffsetY = e.clientY - s.y;
    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.lastPointerT = performance.now();
    s.movedDistance = 0;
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
    const dt = Math.max(0.008, (now - s.lastPointerT) * 0.001);
    const dx = e.clientX - s.lastPointerX;
    const dy = e.clientY - s.lastPointerY;

    s.movedDistance += Math.hypot(dx, dy);
    s.vx = Math.max(-1500, Math.min(1500, dx / dt));
    s.vy = Math.max(-1500, Math.min(1500, dy / dt));
    if (Math.abs(dx) > 1.5) s.facing = dx > 0 ? 1 : -1;

    const maxX = Math.max(12, window.innerWidth - SPRITE_W - 12);
    const floorY = window.innerHeight - SPRITE_H - FLOOR_MARGIN;
    s.x = Math.max(12, Math.min(maxX, e.clientX - s.dragOffsetX));
    s.y = Math.max(12, Math.min(floorY, e.clientY - s.dragOffsetY));

    s.lastPointerX = e.clientX;
    s.lastPointerY = e.clientY;
    s.lastPointerT = now;
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = stateRef.current;
    if (s.mode !== "drag") return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);

    const floorY = window.innerHeight - SPRITE_H - FLOOR_MARGIN;
    if (s.movedDistance < 6 && s.y >= floorY - 4) {
      const next = MOVE_ORDER[moveIdxRef.current % MOVE_ORDER.length];
      moveIdxRef.current += 1;
      startBondMove(next, true);
      return;
    }

    if (performance.now() - s.lastPointerT > 90) {
      s.vx = 0;
      s.vy = 0;
    }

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
        className="pointer-events-none fixed top-0 left-0 z-20 h-2.5 w-12 rounded-full bg-black/50 blur-[2px] dark:bg-white/25"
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
            showQuote(line, 1800);
          }
        }}
        onPointerLeave={() => {
          stateRef.current.hovering = false;
          setHovering(false);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            const next = MOVE_ORDER[moveIdxRef.current % MOVE_ORDER.length];
            moveIdxRef.current += 1;
            startBondMove(next, true);
          }
        }}
        aria-label="Interactive 007 secret agent sprite — click for gunbarrel shot, coat adjust, Bond pose, or tactical dodge; grab and drop anywhere"
        title="Click for 007 moves, or grab & drop me!"
        className={`pointer-events-auto fixed top-0 left-0 z-30 select-none touch-none focus-visible:outline-none ${
          dragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ width: SPRITE_W, height: SPRITE_H }}
      >
        {hovering && !quote && !dragging && (
          <div className="pointer-events-none absolute -top-6 left-1/2 -translate-x-1/2 rounded-full border border-neutral-300 bg-white/95 px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-widest text-neutral-900 shadow-sm dark:border-neutral-700 dark:bg-neutral-900/95 dark:text-white">
            007
          </div>
        )}

        {quote && (
          <div className="font-handwritten pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md border border-neutral-300 bg-white px-2.5 py-0.5 text-base leading-tight font-semibold text-neutral-900 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-100">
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
    </>
  );
}