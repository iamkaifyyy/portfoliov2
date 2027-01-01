import Image from "next/image";
import Link from "next/link";
import { LuArrowRight, LuArrowUpRight, LuFolderOpen } from "react-icons/lu";
import ProjectCard from "./ProjectCard";
import { ALL_PROJECTS, FEATURED_PROJECTS } from "./projects-data";

export default function Projects() {
  return (
    <section id="projects" aria-label="Projects" className="mt-10 scroll-mt-20">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
          <span>Projects</span>
          <span
            lang="zh-HK"
            className="ynz-neon-hover cursor-default text-[0.78em]"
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
          {FEATURED_PROJECTS.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>

      <div className="mt-4">
        <Link
          href="/projects"
          className="ynz-link group relative flex items-center justify-between gap-4 overflow-hidden rounded-xl border border-dashed border-neutral-300 bg-neutral-50/50 px-4 py-3.5 transition-all duration-300 ease-out hover:border-solid hover:border-neutral-500 hover:bg-neutral-100/70 sm:px-5 sm:py-4 dark:border-neutral-700 dark:bg-neutral-950/50 dark:hover:border-neutral-400 dark:hover:bg-neutral-900/60"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/40 to-transparent opacity-0 transition-all duration-700 ease-out group-hover:left-full group-hover:opacity-100 dark:via-white/10"
          />

          <div className="relative flex min-w-0 items-center gap-3.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-white transition-transform duration-300 ease-out group-hover:scale-105 dark:border-neutral-800 dark:bg-neutral-900">
              <LuFolderOpen
                className="h-5 w-5 text-foreground"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </span>

            <div className="min-w-0">
              <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 leading-tight">
                <span className="font-serif text-xl font-normal tracking-tight text-foreground">
                  More projects
                </span>
                <span
                  lang="zh-HK"
                  className="ynz-neon-hover font-serif text-[15px]"
                >
                  更多項目
                </span>
              </p>
              <p className="mt-0.5 truncate text-xs text-neutral-500 dark:text-neutral-400">
                Browse all {ALL_PROJECTS.length} builds &amp; experiments
              </p>
            </div>
          </div>

          <div className="relative flex shrink-0 items-center gap-2.5">
            <span className="hidden text-xs font-medium text-neutral-500 transition-colors group-hover:text-foreground sm:inline dark:text-neutral-400 dark:group-hover:text-white">
              View all
            </span>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-neutral-200 bg-white text-foreground transition-all duration-300 ease-out group-hover:border-foreground group-hover:bg-foreground group-hover:text-background dark:border-neutral-800 dark:bg-neutral-900">
              <LuArrowRight
                className="h-4 w-4 transition-transform duration-300 ease-out group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>
      </div>
    </section>
  );
}
