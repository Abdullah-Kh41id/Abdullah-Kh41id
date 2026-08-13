/**
 * Local/manual runner for the follow-up email job — useful for testing
 * without deploying a cron trigger. In production, prefer calling
 * GET /api/cron/follow-ups from Vercel Cron or another scheduler.
 *
 * Usage: npm run cron:followups
 */
import { runDueFollowUps } from "@/lib/run-follow-ups";

runDueFollowUps()
  .then((result) => {
    console.log("[cron:followups] done", result);
    process.exit(0);
  })
  .catch((error) => {
    console.error("[cron:followups] failed", error);
    process.exit(1);
  });
