"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { LuArrowUpRight } from "react-icons/lu";

type ContributionDay = {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
};

type ContributionData = {
  username: string;
  total: number;
  contributions: ContributionDay[];
};

type HoveredCell = {
  day: ContributionDay;
  x: number;
  y: number;
  cardWidth: number;
};

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: "bg-neutral-100 border-neutral-200/70 dark:bg-neutral-900 dark:border-neutral-800/80",
  1: "bg-[#9be9a8] border-[#82d892]/70 dark:bg-[#0e4429] dark:border-[#145534]/80",
  2: "bg-[#40c463] border-[#31ae52]/70 dark:bg-[#006d32] dark:border-[#0a8240]/80",
  3: "bg-[#30a14e] border-[#268c42]/70 dark:bg-[#26a641] dark:border-[#2fbd4e]/80",
  4: "bg-[#216e39] border-[#195a2e]/70 dark:bg-[#39d353] dark:border-[#53e06c]/80",
};

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function formatDate(iso: string): string {
  const date = new Date(`${iso}T00:00:00Z`);
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function GitHubContributions() {
  const [data, setData] = useState<ContributionData | null>(null);
  const [error, setError] = useState(false);
  const [hovered, setHovered] = useState<HoveredCell | null>(null);

  useEffect(() => {
    let active = true;

    fetch("/api/github")
      .then((res) => {
        if (!res.ok) throw new Error("Failed");
        return res.json() as Promise<ContributionData>;
      })
      .then((json) => {
        if (active) setData(json);
      })
      .catch(() => {
        if (active) setError(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const { weeks, monthLabels } = useMemo(() => {
    if (!data?.contributions.length) {
      return {
        weeks: [] as Array<Array<ContributionDay | null>>,
        monthLabels: [] as Array<{ col: number; label: string }>,
      };
    }

    const sorted = [...data.contributions].sort((a, b) =>
      a.date.localeCompare(b.date)
    );
    const firstWeekday = new Date(`${sorted[0].date}T00:00:00Z`).getUTCDay();
    const padded: Array<ContributionDay | null> = [
      ...Array.from({ length: firstWeekday }, () => null),
      ...sorted,
    ];

    const grouped: Array<Array<ContributionDay | null>> = [];
    for (let i = 0; i < padded.length; i += 7) {
      grouped.push(padded.slice(i, i + 7));
    }

    const labels: Array<{ col: number; label: string }> = [];
    let lastMonth = -1;
    grouped.forEach((week, col) => {
      const firstReal = week.find((d): d is ContributionDay => d !== null);
      if (!firstReal) return;
      const month = Number.parseInt(firstReal.date.slice(5, 7), 10) - 1;
      if (month !== lastMonth) {
        if (labels.length === 0 || col - labels[labels.length - 1].col >= 3) {
          labels.push({ col, label: MONTHS[month] });
          lastMonth = month;
        }
      }
    });

    return { weeks: grouped, monthLabels: labels };
  }, [data]);

  return (
    <section
      id="github"
      aria-label="GitHub contributions"
      className="mt-10 scroll-mt-20"
    >
      <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2">
          <h2 className="inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>GitHub activity</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              動態
            </span>
          </h2>
          <a
            href="https://www.github.com/iamkaifyyy"
            target="_blank"
            rel="noopener noreferrer"
            className="ynz-link inline-flex items-center gap-0.5 text-xs text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 dark:hover:text-white"
          >
            @iamkaifyyy
            <LuArrowUpRight className="h-3 w-3 opacity-70" aria-hidden="true" />
          </a>
        </div>

        {data && (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-medium text-foreground">
              {data.total.toLocaleString("en-IN")}
            </span>{" "}
            contributions in the last year
          </p>
        )}
      </div>

      <div className="relative rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-3.5 sm:p-4 dark:border-neutral-800/80 dark:bg-neutral-950/60">
        <span
          aria-hidden="true"
          className="font-handwritten pointer-events-none absolute -top-9 -right-[134px] hidden rotate-[8deg] select-none text-center text-2xl leading-[1.02] font-semibold tracking-wide text-neutral-500 lg:block xl:-right-[152px] xl:text-[28px] dark:text-neutral-400"
        >
          my commits
          <br />
          ive done
        </span>

        <Image
          src="/loop-arrow.png"
          alt=""
          width={76}
          height={76}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 -right-[74px] hidden h-[68px] w-[68px] -translate-y-[28%] rotate-[12deg] select-none opacity-65 lg:block xl:-right-[84px] xl:h-[76px] xl:w-[76px] dark:invert"
        />

        {error ? (
          <p className="py-6 text-center text-xs text-neutral-500 dark:text-neutral-400">
            Couldn&apos;t load contributions right now — view directly on{" "}
            <a
              href="https://www.github.com/iamkaifyyy"
              target="_blank"
              rel="noopener noreferrer"
              className="ynz-link font-medium text-foreground underline underline-offset-4"
            >
              GitHub
            </a>
            .
          </p>
        ) : !data ? (
          <div
            aria-label="Loading contributions"
            className="h-[112px] w-full animate-pulse rounded-lg bg-neutral-200/60 dark:bg-neutral-900/70"
          />
        ) : (
          <>
            <div className="overflow-x-auto pb-1">
              <div className="relative inline-block min-w-full">
                {/* Month labels */}
                <div className="relative mb-1.5 h-3.5 text-[10px] text-neutral-500 dark:text-neutral-500">
                  {monthLabels.map(({ col, label }) => (
                    <span
                      key={`${label}-${col}`}
                      className="absolute top-0"
                      style={{ left: `${col * 12}px` }}
                    >
                      {label}
                    </span>
                  ))}
                </div>

                {/* Contribution squares */}
                <div className="flex gap-[2px]">
                  {weeks.map((week, wIdx) => (
                    <div key={wIdx} className="flex flex-col gap-[2px]">
                      {Array.from({ length: 7 }, (_, dIdx) => {
                        const day = week[dIdx] ?? null;
                        if (!day) {
                          return (
                            <span
                              key={`empty-${wIdx}-${dIdx}`}
                              className="h-[10px] w-[10px]"
                              aria-hidden="true"
                            />
                          );
                        }

                        return (
                          <button
                            key={day.date}
                            type="button"
                            aria-label={`${day.count} ${
                              day.count === 1 ? "contribution" : "contributions"
                            } on ${formatDate(day.date)}`}
                            onMouseEnter={(e) => {
                              const parent =
                                e.currentTarget.closest(".relative.rounded-xl");
                              if (!parent) return;
                              const parentRect = parent.getBoundingClientRect();
                              const cellRect =
                                e.currentTarget.getBoundingClientRect();
                              setHovered({
                                day,
                                x:
                                  cellRect.left -
                                  parentRect.left +
                                  cellRect.width / 2,
                                y: cellRect.top - parentRect.top,
                                cardWidth: parentRect.width,
                              });
                            }}
                            onMouseLeave={() => setHovered(null)}
                            onFocus={(e) => {
                              const parent =
                                e.currentTarget.closest(".relative.rounded-xl");
                              if (!parent) return;
                              const parentRect = parent.getBoundingClientRect();
                              const cellRect =
                                e.currentTarget.getBoundingClientRect();
                              setHovered({
                                day,
                                x:
                                  cellRect.left -
                                  parentRect.left +
                                  cellRect.width / 2,
                                y: cellRect.top - parentRect.top,
                                cardWidth: parentRect.width,
                              });
                            }}
                            onBlur={() => setHovered(null)}
                            className={`ynz-link h-[10px] w-[10px] rounded-[2px] border transition-transform duration-150 hover:scale-125 focus-visible:scale-125 focus-visible:outline-none ${LEVEL_CLASSES[day.level]}`}
                          />
                        );
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer legend */}
            <div className="mt-2.5 flex items-center justify-end gap-1.5 text-[10px] text-neutral-500 dark:text-neutral-500">
              <span>Less</span>
              {([0, 1, 2, 3, 4] as const).map((level) => (
                <span
                  key={level}
                  className={`h-[10px] w-[10px] rounded-[2px] border ${LEVEL_CLASSES[level]}`}
                  aria-hidden="true"
                />
              ))}
              <span>More</span>
            </div>

            {/* Hover tooltip — clamped dynamically to the card width on every device */}
            {hovered && (
              <div
                role="tooltip"
                className="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-md bg-neutral-900 px-2 py-1 text-[11px] font-medium text-white shadow-md dark:bg-neutral-100 dark:text-neutral-950"
                style={{
                  left: Math.min(
                    Math.max(hovered.x, 96),
                    Math.max(96, hovered.cardWidth - 96)
                  ),
                  top: hovered.y - 6,
                }}
              >
                {hovered.day.count}{" "}
                {hovered.day.count === 1 ? "contribution" : "contributions"} on{" "}
                {formatDate(hovered.day.date)}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
