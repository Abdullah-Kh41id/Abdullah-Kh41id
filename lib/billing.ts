import type { Profile, SubscriptionPlan } from "@/types/database";

export const TRIAL_LENGTH_DAYS = 14;

export interface PlanDefinition {
  id: SubscriptionPlan;
  name: string;
  priceLabel: string;
  priceIdEnvVar?: "STRIPE_PRICE_ID_SOLO" | "STRIPE_PRICE_ID_TEAM";
  quotesPerMonth: number;
}

export const PLANS: Record<SubscriptionPlan, PlanDefinition> = {
  trial: {
    id: "trial",
    name: "Free trial",
    priceLabel: "Free for 14 days",
    quotesPerMonth: 5,
  },
  solo: {
    id: "solo",
    name: "Solo",
    priceLabel: "£29/month",
    priceIdEnvVar: "STRIPE_PRICE_ID_SOLO",
    quotesPerMonth: Infinity,
  },
  team: {
    id: "team",
    name: "Growing Team",
    priceLabel: "£59/month",
    priceIdEnvVar: "STRIPE_PRICE_ID_TEAM",
    quotesPerMonth: Infinity,
  },
  pro: {
    id: "pro",
    name: "Pro",
    priceLabel: "Custom",
    quotesPerMonth: Infinity,
  },
};

export function getStripePriceId(plan: SubscriptionPlan): string | null {
  const definition = PLANS[plan];
  if (!definition.priceIdEnvVar) return null;
  return process.env[definition.priceIdEnvVar] || null;
}

export function trialDaysRemaining(profile: Pick<Profile, "trial_ends_at">) {
  const diffMs = new Date(profile.trial_ends_at).getTime() - Date.now();
  return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
}

/**
 * Whether this account currently has full access to create/send quotes.
 * True while trialing (even past the "quote limit") is intentionally
 * generous — the hard stop is trial *expiry*, not the soft quote count,
 * so a busy plumber never gets blocked mid-job. Once trial has expired,
 * only an active/past_due paid subscription keeps access.
 */
export function hasActiveAccess(
  profile: Pick<Profile, "plan" | "subscription_status" | "trial_ends_at">
): boolean {
  if (profile.plan === "trial") {
    return new Date(profile.trial_ends_at).getTime() > Date.now();
  }
  return (
    profile.subscription_status === "active" ||
    profile.subscription_status === "past_due"
  );
}

export function planDisplayName(plan: SubscriptionPlan) {
  return PLANS[plan].name;
}
