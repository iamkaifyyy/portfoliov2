import Image from "next/image";
import { type ComponentType } from "react";
import {
  LuArrowUpRight,
  LuBot,
  LuKeyRound,
  LuLayers,
  LuTerminal,
} from "react-icons/lu";
import {
  SiEthereum,
  SiExpress,
  SiGooglegemini,
  SiPostgresql,
  SiSolidity,
  SiTypescript,
} from "react-icons/si";
import { GitHubLogo } from "./SocialIcons";

type TagMeta = {
  icon: ComponentType<{ className?: string }>;
  className: string;
};

const TAG_META: Record<string, TagMeta> = {
  TypeScript: { icon: SiTypescript, className: "text-[#3178C6]" },
  Solidity: {
    icon: SiSolidity,
    className: "text-neutral-800 dark:text-neutral-200",
  },
  Express: { icon: SiExpress, className: "text-neutral-900 dark:text-white" },
  PostgreSQL: { icon: SiPostgresql, className: "text-[#4169E1]" },
  "Gemini AI": { icon: SiGooglegemini, className: "text-[#8E75B2]" },
  Web3: { icon: SiEthereum, className: "text-[#627EEA]" },
  DeFi: { icon: SiEthereum, className: "text-[#627EEA]" },
  "AI Agent": { icon: LuBot, className: "text-emerald-500" },
  "Full-Stack": { icon: LuLayers, className: "text-amber-500" },
  BIP39: { icon: LuKeyRound, className: "text-amber-500" },
  CLI: { icon: LuTerminal, className: "text-neutral-600 dark:text-neutral-300" },
};

type Project = {
  title: string;
  description: string;
  tags: string[];
  github: string;
  live?: string;
};

const PROJECTS: Project[] = [
  {
    title: "luminaDeFi",
    description:
      "Decentralised exchange for Trench Bets on Virtuals.io with a fast trading interface.",
    tags: ["TypeScript", "Web3", "DeFi"],
    github: "https://github.com/iamkaifyyy/luminaDeFi",
    live: "https://lumina-de-fi.vercel.app",
  },
  {
    title: "atlas",
    description:
      "No-code AI autonomous agent that executes orders directly on crypto markets.",
    tags: ["Solidity", "AI Agent", "Web3"],
    github: "https://github.com/iamkaifyyy/atlas",
  },
  {
    title: "RescueNet",
    description:
      "Real-time crisis coordination platform visualizing live USGS alerts on a 3D globe.",
    tags: ["TypeScript", "Express", "PostgreSQL"],
    github: "https://github.com/iamkaifyyy/RescueNet",
    live: "https://rescue-net-pi.vercel.app",
  },
  {
    title: "Taaleem",
    description:
      "Learning platform with live classrooms, interactive whiteboards, recorded lectures, and assignments.",
    tags: ["TypeScript", "Full-Stack"],
    github: "https://github.com/iamkaifyyy/Taaleem",
    live: "https://taaleem-one.vercel.app",
  },
  {
    title: "Odyssey",
    description:
      "Web3 BIP39 wallet for BTC, SOL, and ETH supporting public & private key generation.",
    tags: ["TypeScript", "Web3", "BIP39"],
    github: "https://github.com/iamkaifyyy/Odyssey",
    live: "https://odyssey-1yjh.vercel.app",
  },
  {
    title: "CLI-sh",
    description:
      "Custom CLI shell for system commands, Git repo syncing, and AI-powered commands via Gemini.",
    tags: ["TypeScript", "CLI", "Gemini AI"],
    github: "https://github.com/iamkaifyyy/CLI-sh",
  },
];

export default function Projects() {
  return (
    <section aria-label="Projects" className="mt-10">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
          <span>Projects</span>
          <span
            lang="zh-HK"
            className="text-[0.78em] text-[#e11d48] dark:text-[#ff4d79]"
          >
            項目
          </span>
        </h2>
        <a
          href="https://github.com/iamkaifyyy?tab=repositories"
          target="_blank"
          rel="noopener noreferrer"
          className="ynz-link group inline-flex items-center gap-0.5 text-xs text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 dark:hover:text-white"
        >
          View all on GitHub
          <LuArrowUpRight
            className="h-3 w-3 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </a>
      </div>

      <div className="relative">
        <span
          aria-hidden="true"
          className="font-handwritten pointer-events-none absolute -top-9 -left-[134px] hidden -rotate-[8deg] select-none text-center text-2xl leading-[1.02] font-semibold tracking-wide text-neutral-500 lg:block xl:-left-[152px] xl:text-[28px] dark:text-neutral-400"
        >
          projects
          <br />
          i&apos;ve built
        </span>

        <Image
          src="/loop-arrow.png"
          alt=""
          width={76}
          height={76}
          aria-hidden="true"
          className="pointer-events-none absolute top-4 -left-[74px] hidden h-[68px] w-[68px] rotate-[12deg] scale-x-[-1] select-none opacity-65 lg:block xl:-left-[84px] xl:h-[76px] xl:w-[76px] dark:invert"
        />

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
        {PROJECTS.map((project) => (
          <article
            key={project.title}
            className="group flex h-full flex-col rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4 transition-colors duration-200 hover:border-neutral-400 dark:border-neutral-800/80 dark:bg-neutral-950/60 dark:hover:border-neutral-600"
          >
            <div className="flex items-start justify-between gap-3">
              <h3 className="font-sans text-[15px] font-semibold tracking-tight text-foreground">
                {project.title}
              </h3>

              <div className="flex shrink-0 items-center gap-2.5">
                {project.live && (
                  <a
                    href={project.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${project.title} live demo`}
                    title="Live demo"
                    className="ynz-link inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 transition-opacity hover:opacity-80 dark:text-emerald-400"
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full bg-emerald-500"
                      aria-hidden="true"
                    />
                    Live
                    <LuArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                )}

                <a
                  href={project.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${project.title} GitHub repository`}
                  title="GitHub repo"
                  className="ynz-link text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 dark:hover:text-white"
                >
                  <GitHubLogo className="h-4 w-4" />
                </a>
              </div>
            </div>

            <p className="mt-2 flex-1 text-[13px] leading-relaxed text-neutral-600 dark:text-neutral-400">
              {project.description}
            </p>

            <div className="mt-3.5 flex flex-wrap items-center gap-2">
              {project.tags.map((tag) => {
                const meta = TAG_META[tag];
                const Icon = meta?.icon;
                if (!Icon) return null;
                return (
                  <span
                    key={tag}
                    title={tag}
                    aria-label={tag}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-neutral-200 bg-white transition-transform duration-200 hover:scale-110 dark:border-neutral-800 dark:bg-neutral-900"
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 ${meta.className}`}
                      aria-hidden="true"
                    />
                  </span>
                );
              })}
            </div>
          </article>
        ))}
        </div>
      </div>
    </section>
  );
}
