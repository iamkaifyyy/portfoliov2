import Link from "next/link";
import { LuChevronUp } from "react-icons/lu";

type Entry = {
  role: string;
  org: string;
  note?: string;
};

const EXPERIENCES: Entry[] = [
  { role: "AI Engineer", org: "Amigo India", note: "Jul 2026 – Aug 2026" },
  { role: "SDE Intern", org: "RevLabz Solutions", note: "Previously" },
  { role: "Technical Head", org: "SMS Lucknow" },
  { role: "Blockchain Ambassador", org: "Stellar India", note: "Lucknow DAO" },
  { role: "Growth Engineer", org: "ynzstudio" },
];

const EDUCATION: Entry[] = [
  {
    role: "B.Tech CSE (AI/ML)",
    org: "SMS Lucknow (AKTU)",
    note: "Final year",
  },
];

function EntryList({ items }: { items: Entry[] }) {
  return (
    <ul className="space-y-2.5">
      {items.map(({ role, org, note }) => (
        <li
          key={`${role}-${org}`}
          className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-0.5 text-sm"
        >
          <span className="text-neutral-600 dark:text-neutral-400">
            <strong className="font-medium text-foreground">{role}</strong>
            <span className="mx-1.5 text-neutral-400 dark:text-neutral-600">
              ·
            </span>
            {org}
          </span>
          {note && (
            <span className="text-xs text-neutral-500 dark:text-neutral-500">
              {note}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

export default function Experience() {
  return (
    <section aria-label="Experience and Education" className="mt-10 space-y-7">
      <div id="experience" className="scroll-mt-20">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <h2 className="inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>Experience</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              經歷
            </span>
          </h2>

          <Link
            href="/experience"
            aria-label="See what I've done"
            title="See what I've done"
            className="ynz-link group inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 text-foreground transition-all duration-200 ease-out hover:border-foreground hover:bg-foreground hover:text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background dark:border-neutral-800 dark:bg-neutral-900"
          >
            <LuChevronUp
              className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5"
              strokeWidth={2}
              aria-hidden="true"
            />
          </Link>
        </div>
        <EntryList items={EXPERIENCES} />
      </div>

      <div id="education" className="scroll-mt-20">
        <h2 className="mb-3.5 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
          <span>Education</span>
          <span
            lang="zh-HK"
            className="ynz-neon-hover cursor-default text-[0.78em]"
          >
            學歷
          </span>
        </h2>
        <EntryList items={EDUCATION} />
      </div>
    </section>
  );
}
