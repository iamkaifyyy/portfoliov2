import { Dither } from "@/components/ui/dither";
import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowLeft, LuArrowUpRight } from "react-icons/lu";
import Header from "../components/Header";
import ProjectCard from "../components/ProjectCard";
import {
  ALL_PROJECTS,
  FEATURED_PROJECTS,
  MORE_PROJECTS,
} from "../components/projects-data";
import { GitHubLogo } from "../components/SocialIcons";

export const metadata: Metadata = {
  title: "Projects — Kaify Dev",
  description:
    "All software, Web3, AI, full-stack, and CLI projects built by Kaify.",
};

export default function ProjectsPage() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-background px-4 py-5 text-foreground sm:p-6">
      <div className="ynz-ascii-arch pointer-events-none absolute inset-x-0 top-0 h-[145px] overflow-hidden sm:h-[185px]">
        <Dither
          pattern="horizon"
          flip
          colors={[
            "var(--dither-low)",
            "var(--dither-mid)",
            "var(--dither-high)",
          ]}
          className="[--dither-high:#4c1d95] [--dither-low:#c4b5fd] [--dither-mid:#7c3aed] opacity-100 dark:[--dither-high:#ede9fe] dark:[--dither-low:#2e1065] dark:[--dither-mid:#8b5cf6]"
        />
      </div>

      <Header />

      <section className="relative z-10 mx-auto mt-16 max-w-2xl pb-24 sm:mt-24">
        <Link
          href="/"
          className="ynz-link group inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 dark:hover:text-white"
        >
          <LuArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back home</span>
        </Link>

        <div className="mt-6">
          <h1 className="inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-serif text-[32px] font-normal leading-none tracking-tight text-foreground sm:text-[42px]">
            <span>All projects</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.72em]"
            >
              所有項目
            </span>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            {ALL_PROJECTS.length} builds across Web3, AI agents, full-stack web
            apps, and CLI tooling.
          </p>
        </div>

        <hr className="mt-8 border-neutral-200 dark:border-neutral-800" />

        <div className="mt-8">
          <h2 className="mb-4 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>Featured</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              精選
            </span>
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
            {FEATURED_PROJECTS.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>

        <hr className="mt-10 border-neutral-200 dark:border-neutral-800" />

        <div className="mt-8">
          <h2 className="mb-4 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>More builds</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              更多作品
            </span>
          </h2>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4">
            {MORE_PROJECTS.map((project) => (
              <ProjectCard key={project.title} project={project} />
            ))}
          </div>
        </div>

        <div className="mt-10">
          <a
            href="https://github.com/iamkaifyyy?tab=repositories"
            target="_blank"
            rel="noopener noreferrer"
            className="ynz-link group relative flex items-center justify-between gap-4 overflow-hidden rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 px-4 py-3.5 transition-all duration-300 ease-out hover:border-solid hover:border-neutral-500 hover:bg-neutral-100/70 sm:px-5 sm:py-4 dark:border-neutral-700 dark:bg-neutral-950/50 dark:hover:border-neutral-400 dark:hover:bg-neutral-900/60"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
                <GitHubLogo className="ynz-tire-spin h-5 w-5 text-foreground" />
              </span>
              <div className="min-w-0">
                <p className="font-serif text-xl font-normal tracking-tight text-foreground">
                  GitHub repositories
                </p>
                <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                  Source code, forks, and latest commits on GitHub
                </p>
              </div>
            </div>
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white text-foreground transition-all duration-300 ease-out group-hover:border-foreground group-hover:bg-foreground group-hover:text-background dark:border-neutral-800 dark:bg-neutral-900">
              <LuArrowUpRight
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </span>
          </a>
        </div>
      </section>

      <div className="ynz-dither-arch-bottom pointer-events-none absolute inset-x-0 bottom-0 h-[160px] overflow-hidden sm:h-[210px]">
        <Dither
          pattern="horizon"
          colors={[
            "var(--dither-low)",
            "var(--dither-mid)",
            "var(--dither-high)",
          ]}
          className="[--dither-high:#4c1d95] [--dither-low:#c4b5fd] [--dither-mid:#7c3aed] opacity-100 dark:[--dither-high:#ede9fe] dark:[--dither-low:#2e1065] dark:[--dither-mid:#8b5cf6]"
        />
      </div>
    </main>
  );
}
