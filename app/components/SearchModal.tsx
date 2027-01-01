"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  type ComponentType,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import {
  LuArrowUpRight,
  LuBriefcase,
  LuCornerDownLeft,
  LuFileText,
  LuFolderOpen,
  LuGraduationCap,
  LuHash,
  LuHouse,
  LuLayers,
  LuMail,
  LuSearch,
  LuShare2,
  LuSparkles,
  LuUser,
  LuX,
} from "react-icons/lu";
import { ALL_PROJECTS } from "./projects-data";
import { GitHubLogo, LinkedInLogo, XLogo } from "./SocialIcons";

type SearchGroup = "Sections" | "Pages" | "Projects" | "Links";

type SearchItem = {
  id: string;
  group: SearchGroup;
  title: string;
  zh?: string;
  subtitle: string;
  keywords: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  action:
    | { type: "section"; sectionId: string }
    | { type: "route"; href: string }
    | { type: "external"; href: string }
    | { type: "mailto"; href: string };
};

const GROUP_ORDER: SearchGroup[] = ["Sections", "Pages", "Projects", "Links"];

const BASE_ITEMS: SearchItem[] = [
  // Home page sections
  {
    id: "sec-about",
    group: "Sections",
    title: "About",
    zh: "啟飛",
    subtitle: "Bio, role, and intro",
    keywords: "about bio intro hero kaify home ai engineer web3 developer",
    icon: LuUser,
    action: { type: "section", sectionId: "about" },
  },
  {
    id: "sec-socials",
    group: "Sections",
    title: "Social links",
    subtitle: "GitHub, X, LinkedIn, Gmail, Resume",
    keywords: "social links connect contact github x twitter linkedin email gmail resume cv",
    icon: LuShare2,
    action: { type: "section", sectionId: "socials" },
  },
  {
    id: "sec-github",
    group: "Sections",
    title: "GitHub activity",
    zh: "動態",
    subtitle: "Contribution graph & commits",
    keywords: "github contributions commits graph activity heatmap iamkaifyyy",
    icon: GitHubLogo,
    action: { type: "section", sectionId: "github" },
  },
  {
    id: "sec-projects",
    group: "Sections",
    title: "Projects",
    zh: "項目",
    subtitle: "Featured builds on home",
    keywords: "projects work portfolio builds featured apps",
    icon: LuFolderOpen,
    action: { type: "section", sectionId: "projects" },
  },
  {
    id: "sec-stacks",
    group: "Sections",
    title: "Stacks",
    zh: "技術棧",
    subtitle: "Languages, frontend, backend, Web3, DevOps",
    keywords:
      "tech stack skills languages frontend backend web3 databases devops tools typescript python rust solidity react nextjs docker postgres mongodb supabase solana",
    icon: LuLayers,
    action: { type: "section", sectionId: "stacks" },
  },
  {
    id: "sec-experience",
    group: "Sections",
    title: "Experience",
    zh: "經歷",
    subtitle: "Internships, leadership & studio",
    keywords: "experience work internships amigo revlabz sms lucknow stellar dao growth engineer ynzstudio",
    icon: LuBriefcase,
    action: { type: "section", sectionId: "experience" },
  },
  {
    id: "sec-education",
    group: "Sections",
    title: "Education",
    zh: "學歷",
    subtitle: "B.Tech CSE (AI/ML), SMS Lucknow",
    keywords: "education degree college university btech cse ai ml sms lucknow aktu",
    icon: LuGraduationCap,
    action: { type: "section", sectionId: "education" },
  },
  {
    id: "sec-ask-ai",
    group: "Sections",
    title: "Ask AI about me",
    zh: "人工智能",
    subtitle: "ChatGPT, Perplexity, Gemini, Claude",
    keywords: "ai agents ask chatgpt claude perplexity gemini prompt summary candidate",
    icon: LuSparkles,
    action: { type: "section", sectionId: "ask-ai" },
  },

  // Dedicated routes
  {
    id: "page-home",
    group: "Pages",
    title: "Home",
    subtitle: "/",
    keywords: "home index top start main",
    icon: LuHouse,
    action: { type: "route", href: "/" },
  },
  {
    id: "page-projects",
    group: "Pages",
    title: "All projects",
    zh: "所有項目",
    subtitle: `/projects · ${ALL_PROJECTS.length} builds`,
    keywords: "all projects page archive catalog builds repositories",
    icon: LuFolderOpen,
    action: { type: "route", href: "/projects" },
  },
  {
    id: "page-experience",
    group: "Pages",
    title: "What I've done",
    zh: "經歷一覽",
    subtitle: "/experience · Full ATS summary",
    keywords: "experience page full resume ats details roles competencies",
    icon: LuBriefcase,
    action: { type: "route", href: "/experience" },
  },

  // Direct links
  {
    id: "link-github",
    group: "Links",
    title: "GitHub",
    subtitle: "github.com/iamkaifyyy",
    keywords: "github profile code repos iamkaifyyy",
    icon: GitHubLogo,
    action: { type: "external", href: "https://www.github.com/iamkaifyyy" },
  },
  {
    id: "link-x",
    group: "Links",
    title: "X (Twitter)",
    subtitle: "x.com/iamkaifyyy",
    keywords: "x twitter social iamkaifyyy",
    icon: XLogo,
    action: { type: "external", href: "https://www.x.com/iamkaifyyy" },
  },
  {
    id: "link-linkedin",
    group: "Links",
    title: "LinkedIn",
    subtitle: "linkedin.com/in/iamkaifyyy",
    keywords: "linkedin profile career network iamkaifyyy",
    icon: LinkedInLogo,
    action: {
      type: "external",
      href: "https://www.linkedin.com/in/iamkaifyyy",
    },
  },
  {
    id: "link-mail",
    group: "Links",
    title: "Email / Hire me",
    subtitle: "mkaifm728@gmail.com",
    keywords: "email gmail hire contact mail",
    icon: LuMail,
    action: { type: "mailto", href: "mailto:mkaifm728@gmail.com" },
  },
  {
    id: "link-resume",
    group: "Links",
    title: "Resume",
    subtitle: "/resume.pdf",
    keywords: "resume cv pdf download",
    icon: LuFileText,
    action: { type: "external", href: "/resume.pdf" },
  },
];

const PROJECT_ITEMS: SearchItem[] = ALL_PROJECTS.map((project) => ({
  id: `proj-${project.title}`,
  group: "Projects",
  title: project.title,
  subtitle: project.live ? "Live demo" : "GitHub repo",
  keywords: `${project.title} ${project.description} ${project.tags.join(" ")}`,
  icon: LuHash,
  action: { type: "external", href: project.live ?? project.github },
}));

const ALL_ITEMS: SearchItem[] = [...BASE_ITEMS, ...PROJECT_ITEMS];

type SearchModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function SearchModal({ open, onClose }: SearchModalProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const lastFocusedRef = useRef<HTMLElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ITEMS;

    const terms = q.split(/\s+/);
    return ALL_ITEMS.filter((item) => {
      const haystack =
        `${item.title} ${item.zh ?? ""} ${item.subtitle} ${item.group} ${item.keywords}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
  }, [query]);

  const grouped = useMemo(() => {
    return GROUP_ORDER.map((group) => ({
      group,
      items: filtered.filter((item) => item.group === group),
    })).filter((section) => section.items.length > 0);
  }, [filtered]);

  const flatItems = useMemo(
    () => grouped.flatMap((section) => section.items),
    [grouped]
  );

  const handleClose = useCallback(() => {
    setQuery("");
    setActiveIndex(0);
    onClose();
  }, [onClose]);

  const executeItem = useCallback(
    (item: SearchItem) => {
      const { action } = item;
      handleClose();

      // Let body scroll unlock before jumping to anchor
      document.body.style.overflow = "";

      if (action.type === "section") {
        if (pathname === "/") {
          window.requestAnimationFrame(() => {
            const el = document.getElementById(action.sectionId);
            if (el) {
              const reduced = window.matchMedia(
                "(prefers-reduced-motion: reduce)"
              ).matches;
              el.scrollIntoView({
                behavior: reduced ? "auto" : "smooth",
                block: "start",
              });
              window.history.replaceState(null, "", `/#${action.sectionId}`);
            }
          });
        } else {
          router.push(`/#${action.sectionId}`);
        }
        return;
      }

      if (action.type === "route") {
        if (pathname !== action.href) {
          router.push(action.href);
        } else {
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
        return;
      }

      if (action.type === "mailto") {
        window.location.href = action.href;
        return;
      }

      window.open(action.href, "_blank", "noopener,noreferrer");
    },
    [handleClose, pathname, router]
  );

  // Lock background scroll & manage focus
  useEffect(() => {
    if (!open) return;

    lastFocusedRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      lastFocusedRef.current?.focus?.();
    };
  }, [open]);

  // Keep active row visible when navigating with arrow keys
  useEffect(() => {
    if (!open) return;
    itemRefs.current[activeIndex]?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  if (!open || typeof document === "undefined") {
    return null;
  }

  const clampedIndex =
    flatItems.length === 0 ? 0 : Math.min(activeIndex, flatItems.length - 1);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      event.preventDefault();
      handleClose();
      return;
    }

    if (flatItems.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatItems.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      executeItem(flatItems[clampedIndex]);
    }
  };

  let runningIndex = -1;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search navigation"
      onKeyDown={handleKeyDown}
      onClick={handleClose}
      className="ynz-lightbox-backdrop-in fixed inset-0 z-[100] flex items-start justify-center bg-black/50 px-4 pt-[12vh] backdrop-blur-sm sm:pt-[15vh]"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="ynz-lightbox-zoom-in w-full max-w-lg overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-2xl dark:border-neutral-800 dark:bg-neutral-950"
      >
        {/* Search input */}
        <div className="flex items-center gap-3 border-b border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <LuSearch
            className="h-4 w-4 shrink-0 text-neutral-400"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a section, page, project, or link..."
            aria-label="Search sections, pages, projects, and links"
            className="w-full bg-transparent text-sm text-foreground placeholder:text-neutral-400 focus:outline-none dark:placeholder:text-neutral-500"
          />
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close search"
            className="ynz-link inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-foreground dark:hover:bg-neutral-900 dark:hover:text-white"
          >
            <LuX className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Results list */}
        <div
          role="listbox"
          aria-label="Search results"
          className="max-h-[52vh] overflow-y-auto overscroll-contain p-2"
        >
          {grouped.length === 0 ? (
            <p className="px-3 py-10 text-center text-sm text-neutral-500 dark:text-neutral-400">
              No matches for &ldquo;{query}&rdquo;.
            </p>
          ) : (
            grouped.map(({ group, items }) => (
              <div key={group} className="mb-2 last:mb-0">
                <p className="px-2.5 pt-2 pb-1 text-[11px] font-medium tracking-wider text-neutral-400 uppercase dark:text-neutral-500">
                  {group}
                </p>
                <div className="space-y-0.5">
                  {items.map((item) => {
                    runningIndex += 1;
                    const idx = runningIndex;
                    const isActive = idx === clampedIndex;
                    const Icon = item.icon;
                    const isExternal =
                      item.action.type === "external" ||
                      item.action.type === "mailto";

                    return (
                      <button
                        key={item.id}
                        ref={(el) => {
                          itemRefs.current[idx] = el;
                        }}
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => executeItem(item)}
                        className={`ynz-link flex w-full items-center justify-between gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                          isActive
                            ? "bg-neutral-100 text-foreground dark:bg-neutral-900 dark:text-white"
                            : "text-neutral-700 hover:bg-neutral-100/70 dark:text-neutral-300 dark:hover:bg-neutral-900/70"
                        }`}
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-neutral-700 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-300">
                            <Icon className="h-4 w-4" aria-hidden="true" />
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-baseline gap-1.5 truncate text-sm font-medium">
                              <span className="truncate">{item.title}</span>
                              {item.zh && (
                                <span
                                  lang="zh-HK"
                                  className="shrink-0 text-[11px] font-normal text-[#e11d48] dark:text-[#ff4d79]"
                                >
                                  {item.zh}
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                              {item.subtitle}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-neutral-400">
                          {isExternal ? (
                            <LuArrowUpRight
                              className="h-3.5 w-3.5"
                              aria-hidden="true"
                            />
                          ) : (
                            isActive && (
                              <LuCornerDownLeft
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            )
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer hints */}
        <div className="flex items-center justify-between border-t border-neutral-200 px-4 py-2 text-[11px] text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
          <div className="flex items-center gap-3">
            <span>
              <kbd className="rounded border border-neutral-300 px-1 py-0.5 font-sans text-[10px] dark:border-neutral-700">
                ↑↓
              </kbd>{" "}
              navigate
            </span>
            <span>
              <kbd className="rounded border border-neutral-300 px-1 py-0.5 font-sans text-[10px] dark:border-neutral-700">
                ↵
              </kbd>{" "}
              jump
            </span>
          </div>
          <span>
            <kbd className="rounded border border-neutral-300 px-1 py-0.5 font-sans text-[10px] dark:border-neutral-700">
              esc
            </kbd>{" "}
            close
          </span>
        </div>
      </div>
    </div>,
    document.body
  );
}
