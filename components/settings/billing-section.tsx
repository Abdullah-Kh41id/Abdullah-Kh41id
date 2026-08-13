"use client";

import { useTransition } from "react";
import { CreditCard, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { createBillingPortalSessionAction, createCheckoutSessionAction } from "@/actions/billing";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PLANS, trialDaysRemaining } from "@/lib/billing";
import { formatDate } from "@/lib/utils";
import type { Profile } from "@/types/database";

export function BillingSection({ profile }: { profile: Profile }) {
  const [isPending, startTransition] = useTransition();

  function upgrade(plan: "solo" | "team") {
    startTransition(async () => {
      const result = await createCheckoutSessionAction(plan);
      if (result?.error) toast.error(result.error);
    });
  }

  function manageBilling() {
    startTransition(async () => {
      const result = await createBillingPortalSessionAction();
      if (result?.error) toast.error(result.error);
    });
  }

  const isTrial = profile.plan === "trial";
  const daysLeft = isTrial ? trialDaysRemaining(profile) : null;
  const isPaid = profile.subscription_status === "active" || profile.subscription_status === "past_due";

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-medium">{PLANS[profile.plan].name}</p>
            <Badge variant={isPaid ? "success" : isTrial && daysLeft && daysLeft <= 3 ? "warning" : "secondary"}>
              {isTrial ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} left` : profile.subscription_status}
            </Badge>
          </div>
          {profile.current_period_end && isPaid && (
            <p className="mt-1 text-xs text-muted-foreground">
              Renews {formatDate(profile.current_period_end)}
            </p>
          )}
          {isTrial && (
            <p className="mt-1 text-xs text-muted-foreground">
              No card required during your trial — upgrade any time.
            </p>
          )}
        </div>
        {profile.stripe_customer_id && (
          <Button variant="outline" size="sm" onClick={manageBilling} disabled={isPending} className="gap-2">
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <CreditCard className="size-4" />}
            Manage billing
          </Button>
        )}
      </div>

      {!isPaid && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
            <p className="font-medium">Solo — {PLANS.solo.priceLabel}</p>
            <p className="text-xs text-muted-foreground">
              Unlimited quotes and automatic follow-ups for one plumber.
            </p>
            <Button size="sm" className="mt-2" onClick={() => upgrade("solo")} disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Upgrade to Solo
            </Button>
          </div>
          <div className="flex flex-col gap-2 rounded-lg border border-border p-4">
            <p className="font-medium">Growing Team — {PLANS.team.priceLabel}</p>
            <p className="text-xs text-muted-foreground">
              Everything in Solo, plus up to 10 team members.
            </p>
            <Button size="sm" className="mt-2" onClick={() => upgrade("team")} disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Upgrade to Growing Team
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
