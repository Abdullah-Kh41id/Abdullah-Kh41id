import { NextResponse } from "next/server";

import { runDueFollowUps } from "@/lib/run-follow-ups";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/**
 * Triggered daily by a cron scheduler (Vercel Cron, GitHub Actions, or
 * any external scheduler) to send due follow-up emails. Protect this
 * route by setting CRON_SECRET and calling it with:
 *   Authorization: Bearer <CRON_SECRET>
 */
export async function GET(request: Request) {
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret) {
    const authHeader = request.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  try {
    const result = await runDueFollowUps();
    return NextResponse.json({ ok: true, ...result });
  } catch (error) {
    console.error("[cron/follow-ups] failed", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
