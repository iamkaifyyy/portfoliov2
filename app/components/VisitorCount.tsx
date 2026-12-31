"use client";

import { useEffect, useState } from "react";

type Stats = { count: number; since: string | null };

// Shared so React never counts twice on one page load
let request: Promise<Stats> | null = null;

function loadStats(): Promise<Stats> {
  request ??= fetch("/api/visits", { method: "POST" })
    .then((r) => {
      if (!r.ok) throw new Error("Visitor count unavailable");
      return r.json();
    })
    .catch((err) => {
      request = null;
      throw err;
    });
  return request;
}

export default function VisitorCount() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    loadStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  if (!stats) return null;

  const since = stats.since
    ? new Date(stats.since).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : null;

  return (
    <p className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs leading-6 text-neutral-500 dark:text-neutral-400">
      <span
        className="h-1.5 w-1.5 rounded-full bg-emerald-500"
        aria-hidden="true"
      />
      <span>
        <span className="font-medium text-neutral-700 dark:text-neutral-300">
          {stats.count.toLocaleString("en-IN")}
        </span>{" "}
        {stats.count === 1 ? "visitor" : "visitors"}
        {since && ` since ${since}`}
      </span>
    </p>
  );
}
