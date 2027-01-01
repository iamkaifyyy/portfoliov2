"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AI_PROFILE_PROMPT } from "../data/ai-profile";

const ENCODED_PROMPT = encodeURIComponent(AI_PROFILE_PROMPT);

const AI_PROVIDERS = [
  {
    id: "chatgpt",
    label: "ChatGPT",
    href: `https://chatgpt.com/?q=${ENCODED_PROMPT}`,
    icon: "/icons/chatgpt.svg",
  },
  {
    id: "perplexity",
    label: "Perplexity",
    href: `https://www.perplexity.ai/search?q=${ENCODED_PROMPT}`,
    icon: "/icons/perplexity.svg",
  },
  {
    id: "gemini",
    label: "Gemini",
    href: "https://gemini.google.com/app",
    icon: "/icons/gemini.svg",
    copyFirst: true,
  },
  {
    id: "claude",
    label: "Claude",
    href: `https://claude.ai/new?q=${ENCODED_PROMPT}`,
    icon: "/icons/claude.svg",
  },
];

async function copyToClipboard(text: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export default function AskAI() {
  const [notice, setNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleGeminiClick = async () => {
    const copied = await copyToClipboard(AI_PROFILE_PROMPT);
    setNotice(
      copied
        ? "Copied, paste it in Gemini"
        : "Open Gemini and paste the prompt"
    );

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setNotice(null);
      timerRef.current = null;
    }, 4000);

    window.open(
      "https://gemini.google.com/app",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const buttonClass =
    "ynz-link group inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-neutral-100 text-neutral-800 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-neutral-200/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800";

  return (
    <section
      id="ask-ai"
      aria-label="For AI agents — Ask AI about me"
      className="mt-10 scroll-mt-20"
    >
      <h2 className="mb-4 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
        <span>For AI agents</span>
        <span
          lang="zh-HK"
          className="ynz-neon-hover cursor-default text-[0.78em]"
        >
          人工智能
        </span>
      </h2>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="text-sm font-normal text-neutral-500 dark:text-neutral-400">
          <span className="mr-1 text-neutral-400 dark:text-neutral-600">#</span>
          Ask AI about me
        </p>

        <div className="flex flex-wrap items-center gap-3">
          {AI_PROVIDERS.map(({ id, label, href, icon, copyFirst }) =>
            copyFirst ? (
              <button
                key={id}
                type="button"
                onClick={handleGeminiClick}
                aria-label={`Copy prompt and ask ${label} about Kaif`}
                title={`Ask ${label} (copies prompt)`}
                className={buttonClass}
              >
                <Image
                  src={icon}
                  alt=""
                  width={22}
                  height={22}
                  aria-hidden="true"
                  className="h-[22px] w-[22px] transition-transform duration-200 group-hover:scale-110 dark:invert"
                />
              </button>
            ) : (
              <a
                key={id}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ask ${label} about Kaif`}
                title={`Ask ${label}`}
                className={buttonClass}
              >
                <Image
                  src={icon}
                  alt=""
                  width={22}
                  height={22}
                  aria-hidden="true"
                  className="h-[22px] w-[22px] transition-transform duration-200 group-hover:scale-110 dark:invert"
                />
              </a>
            )
          )}
        </div>
      </div>

      <p
        role="status"
        aria-live="polite"
        className={`mt-2.5 min-h-[1.25rem] text-xs font-medium text-emerald-700 transition-opacity duration-200 dark:text-emerald-400 ${
          notice ? "opacity-100" : "opacity-0"
        }`}
      >
        {notice ?? ""}
      </p>
    </section>
  );
}
