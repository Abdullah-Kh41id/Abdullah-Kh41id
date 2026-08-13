"use server";

import { redirect } from "next/navigation";

import { getStripePriceId } from "@/lib/billing";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import type { SubscriptionPlan } from "@/types/database";

function getBaseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

export async function createCheckoutSessionAction(plan: SubscriptionPlan) {
  if (!isStripeConfigured()) {
    return { error: "Billing isn't configured yet. Contact support." };
  }

  const priceId = getStripePriceId(plan);
  if (!priceId) {
    return { error: "That plan isn't available for self-serve checkout yet." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id, company_name, email")
    .eq("id", user.id)
    .single();

  if (!profile) return { error: "Profile not found" };

  const stripe = getStripe();
  const baseUrl = getBaseUrl();

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: [{ price: priceId, quantity: 1 }],
    customer: profile.stripe_customer_id || undefined,
    customer_email: profile.stripe_customer_id ? undefined : profile.email,
    client_reference_id: user.id,
    subscription_data: {
      metadata: { supabase_user_id: user.id, plan },
    },
    success_url: `${baseUrl}/dashboard/settings?checkout=success`,
    cancel_url: `${baseUrl}/dashboard/settings?checkout=cancelled`,
    allow_promotion_codes: true,
  });

  if (!session.url) {
    return { error: "Could not start checkout. Please try again." };
  }

  redirect(session.url);
}

export async function createBillingPortalSessionAction() {
  if (!isStripeConfigured()) {
    return { error: "Billing isn't configured yet. Contact support." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("stripe_customer_id")
    .eq("id", user.id)
    .single();

  if (!profile?.stripe_customer_id) {
    return { error: "No billing account found yet. Upgrade a plan first." };
  }

  const stripe = getStripe();
  const session = await stripe.billingPortal.sessions.create({
    customer: profile.stripe_customer_id,
    return_url: `${getBaseUrl()}/dashboard/settings`,
  });

  redirect(session.url);
}
