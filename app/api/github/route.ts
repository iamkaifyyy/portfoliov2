import { metric } from "@vercel/functions";
import { NextResponse } from "next/server";

const GITHUB_USERNAME = "iamkaifyyy";
const API_URL = `https://github-contributions-api.jogruber.de/v4/${GITHUB_USERNAME}?y=last`;

type UpstreamResponse = {
  total?: { lastYear?: number };
  contributions?: Array<{
    date: string;
    count: number;
    level: 0 | 1 | 2 | 3 | 4;
  }>;
};

export async function GET() {
  const startedAt = performance.now();

  try {
    const res = await fetch(API_URL, {
      next: { revalidate: 3600 },
    });

    if (!res.ok) {
      metric("github.contributions_fetch", 1, { outcome: "upstream_error" });
      return NextResponse.json(
        { error: "Unable to load GitHub contributions" },
        { status: 502 }
      );
    }

    const data: UpstreamResponse = await res.json();
    metric("github.contributions_fetch", 1, { outcome: "success" });

    return NextResponse.json(
      {
        username: GITHUB_USERNAME,
        total: data.total?.lastYear ?? 0,
        contributions: data.contributions ?? [],
      },
      {
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        },
      }
    );
  } catch {
    metric("github.contributions_fetch", 1, { outcome: "error" });
    return NextResponse.json(
      { error: "Unable to load GitHub contributions" },
      { status: 502 }
    );
  } finally {
    metric("github.contributions_duration_ms", performance.now() - startedAt);
  }
}
