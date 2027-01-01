"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LuX } from "react-icons/lu";

export default function ProfileAvatar() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const closeModal = useCallback(() => {
    if (closing) return;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reduced) {
      setOpen(false);
      setClosing(false);
      triggerRef.current?.focus();
      return;
    }
    setClosing(true);
    closeTimerRef.current = window.setTimeout(() => {
      setOpen(false);
      setClosing(false);
      triggerRef.current?.focus();
    }, 220);
  }, [closing]);

  const openModal = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setClosing(false);
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, closeModal]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={openModal}
        aria-label="Open Kaify profile photo"
        title="Click to magnify"
        className="ynz-flip-card ynz-link block h-20 w-20 shrink-0 [perspective:1000px] focus-visible:outline-none sm:h-[104px] sm:w-[104px]"
      >
        <div className="ynz-flip-inner">
          <div className="ynz-flip-face overflow-hidden rounded-2xl border-2 border-black bg-neutral-100 dark:bg-neutral-900">
            <Image
              src="/avatar.jpg"
              alt="Kaify"
              fill
              priority
              sizes="(min-width: 640px) 104px, 80px"
              className="object-cover object-[center_45%]"
            />
          </div>

          {/* Swap /avatar-back.jpg for /avatar-back.gif once you place the animated .gif in public/ */}
          <div className="ynz-flip-face ynz-flip-back overflow-hidden rounded-2xl border-2 border-black bg-neutral-100 dark:bg-neutral-900">
            <Image
              src="/avatar-back.jpg"
              alt="Kaify hover artwork"
              fill
              unoptimized
              sizes="(min-width: 640px) 104px, 80px"
              className="object-cover"
            />
          </div>
        </div>
      </button>

      {open &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Magnified profile photo of Kaify"
            onClick={closeModal}
            className={`fixed inset-0 z-[60] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md sm:p-6 ${
              closing ? "ynz-lightbox-backdrop-out" : "ynz-lightbox-backdrop-in"
            }`}
          >
            <button
              type="button"
              onClick={closeModal}
              aria-label="Close magnified photo"
              title="Close (Esc)"
              className="ynz-link absolute top-4 right-4 z-10 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-6 sm:right-6"
            >
              <LuX className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
            </button>

            <div
              onClick={(e) => e.stopPropagation()}
              className={`relative flex max-h-[85vh] max-w-[92vw] flex-col items-center ${
                closing ? "ynz-lightbox-zoom-out" : "ynz-lightbox-zoom-in"
              }`}
            >
              <div className="relative overflow-hidden rounded-2xl border-2 border-white/20 bg-neutral-950 shadow-2xl">
                <Image
                  src="/avatar.jpg"
                  alt="Kaify profile photo magnified"
                  width={900}
                  height={1600}
                  priority
                  className="max-h-[80vh] w-auto max-w-[90vw] object-contain"
                />
              </div>
              <p className="mt-3 font-serif text-xl tracking-wide text-white/90">
                Kaify
              </p>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
