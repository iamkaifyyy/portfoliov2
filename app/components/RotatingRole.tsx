"use client";

import { useEffect, useRef, useState } from "react";

const ROLES = ["AI Engineer", "Web2/Web3 Developer"];
const ITEMS = [...ROLES, ROLES[0]];
const INTERVAL_MS = 1600;

export default function RotatingRole() {
  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const indexRef = useRef(0);

  useEffect(() => {
    indexRef.current = index;
  }, [index]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const interval = window.setInterval(() => {
      if (indexRef.current >= ROLES.length) {
        setAnimate(false);
        setIndex(0);
      } else {
        setAnimate(true);
        setIndex((prev) => prev + 1);
      }
    }, INTERVAL_MS);

    return () => window.clearInterval(interval);
  }, []);

  const handleTransitionEnd = () => {
    if (index === ROLES.length) {
      setAnimate(false);
      setIndex(0);
    }
  };

  return (
    <p className="text-sm leading-6 text-neutral-600 dark:text-neutral-400">
      <span className="sr-only">{ROLES.join(", ")}</span>
      <span className="block h-6 overflow-hidden" aria-hidden="true">
        <span
          onTransitionEnd={handleTransitionEnd}
          className={`flex flex-col ${
            animate
              ? "transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
              : "transition-none"
          }`}
          style={{ transform: `translateY(-${index * 1.5}rem)` }}
        >
          {ITEMS.map((role, i) => (
            <span key={`${role}-${i}`} className="block h-6 leading-6">
              {role}
            </span>
          ))}
        </span>
      </span>
    </p>
  );
}
