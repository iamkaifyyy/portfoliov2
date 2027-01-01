"use client";

import Lenis from "lenis";
import { useEffect } from "react";

export function useLenis() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const lenis = new Lenis({
      lerp: 0.1,
      smoothWheel: true,
      autoRaf: true,
      prevent: (node) =>
        document.body.style.overflow === "hidden" ||
        Boolean(node.closest('[role="dialog"]')),
    });

    return () => {
      lenis.destroy();
    };
  }, []);
}
