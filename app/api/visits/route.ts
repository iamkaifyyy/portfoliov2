import { Redis } from "@upstash/redis";
import { metric } from "@vercel/functions";
import { NextRequest, NextResponse } from "next/server";

const BOTS =
  /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|whatsapp/i;

// Test visits and real visits are stored separately
const isLive =
  (process.env.VERCEL_ENV ?? process.env.NODE_ENV) === "production";
const PREFIX = isLive ? "portfolio" : "portfolio-dev";

let redisClient: Redis | null = null;
function getRedis(): Redis {
  redisClient ??= Redis.fromEnv();
  return redisClient;
}

export async function POST(req: NextRequest) {
  const startedAt = performance.now();

  try {
    const redis = getRedis();
    const seen = req.cookies.has("visited");
    const isBot = BOTS.test(req.headers.get("user-agent") ?? "");
    const isNew = !seen && !isBot;

    if (isNew) {
      const today = new Date().toLocaleDateString("en-CA", {
        timeZone: "Asia/Kolkata",
      });
      await redis.set(`${PREFIX}:since`, today, { nx: true }); // saved only once
    }

    const count = isNew
      ? await redis.incr(`${PREFIX}:visitors`)
      : Number((await redis.get(`${PREFIX}:visitors`)) ?? 0);
    const since = await redis.get<string>(`${PREFIX}:since`);

    const outcome = isBot ? "bot" : isNew ? "new" : "returning";
    metric("visits.recorded", 1, { outcome });

    const res = NextResponse.json({ count, since });
    if (isNew) {
      res.cookies.set("visited", "1", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 400,
      });
    }
    return res;
  } catch (error) {
    metric("visits.recorded", 1, { outcome: "error" });
    throw error;
  } finally {
    metric("visits.duration_ms", performance.now() - startedAt);
  }
}
