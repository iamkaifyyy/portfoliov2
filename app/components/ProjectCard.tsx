import { LuArrowUpRight } from "react-icons/lu";
import { type Project, TAG_META } from "./projects-data";
import { GitHubLogo } from "./SocialIcons";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="group flex h-full flex-col rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4 transition-colors duration-200 hover:border-neutral-400 dark:border-neutral-800/80 dark:bg-neutral-950/60 dark:hover:border-neutral-600">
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
  );
}
