import Link from "next/link";
import { AlertTriangle, Sparkles } from "lucide-react";

import { hasActiveAccess, trialDaysRemaining } from "@/lib/billing";
import type { Profile } from "@/types/database";

export function TrialBanner({ profile }: { profile: Profile }) {
  if (profile.plan !== "trial") return null;

  const daysLeft = trialDaysRemaining(profile);
  const active = hasActiveAccess(profile);

  if (!active) {
    return (
      <Link
        href="/dashboard/settings#billing"
        className="flex items-center justify-center gap-2 bg-destructive px-4 py-2 text-center text-sm font-medium text-destructive-foreground"
      >
        <AlertTriangle className="size-4" />
        Your free trial has ended — upgrade to keep sending quotes
      </Link>
    );
  }

  if (daysLeft <= 5) {
    return (
      <Link
        href="/dashboard/settings#billing"
        className="flex items-center justify-center gap-2 bg-accent px-4 py-2 text-center text-sm font-medium text-accent-foreground"
      >
        <Sparkles className="size-4" />
        {daysLeft} day{daysLeft === 1 ? "" : "s"} left in your free trial — upgrade any time
      </Link>
    );
  }

  return null;
}
