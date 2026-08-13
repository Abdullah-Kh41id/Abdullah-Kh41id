import { NextResponse } from "next/server";
import type Stripe from "stripe";

import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import type { SubscriptionPlan, SubscriptionStatus } from "@/types/database";

export const dynamic = "force-dynamic";

function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  switch (status) {
    case "active":
      return "active";
    case "past_due":
    case "unpaid":
      return "past_due";
    case "canceled":
    case "incomplete_expired":
      return "canceled";
    default:
      return "incomplete";
  }
}

function planFromPriceId(priceId: string | undefined): SubscriptionPlan {
  if (priceId === process.env.STRIPE_PRICE_ID_TEAM) return "team";
  if (priceId === process.env.STRIPE_PRICE_ID_SOLO) return "solo";
  return "solo";
}

/**
 * Stripe webhook — keeps profiles.plan/subscription_status in sync with
 * the customer's actual subscription. This is the only place those
 * columns are ever written (see the column-level GRANTs in
 * 0004_billing.sql), so Stripe is always the source of truth.
 *
 * Configure this URL in the Stripe Dashboard -> Developers -> Webhooks:
 *   https://<your-domain>/api/webhooks/stripe
 * Subscribe to: checkout.session.completed, customer.subscription.*
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    console.error("[stripe webhook] STRIPE_WEBHOOK_SECRET is not set");
    return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  const payload = await request.text();
  const stripe = getStripe();

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(payload, signature, webhookSecret);
  } catch (error) {
    console.error("[stripe webhook] signature verification failed", error);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = createAdminClient();

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        const userId = session.client_reference_id;
        if (userId && session.customer) {
          await supabase
            .from("profiles")
            .update({ stripe_customer_id: String(session.customer) })
            .eq("id", userId);
        }
        break;
      }

      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted": {
        const subscription = event.data.object as Stripe.Subscription;
        const customerId = String(subscription.customer);
        const priceId = subscription.items.data[0]?.price?.id;
        const periodEnd = subscription.items.data[0]?.current_period_end;

        await supabase
          .from("profiles")
          .update({
            stripe_subscription_id: subscription.id,
            subscription_status: mapStripeStatus(subscription.status),
            plan:
              subscription.status === "canceled"
                ? "trial"
                : planFromPriceId(priceId),
            current_period_end: periodEnd
              ? new Date(periodEnd * 1000).toISOString()
              : null,
          })
          .eq("stripe_customer_id", customerId);
        break;
      }

      default:
        break;
    }
  } catch (error) {
    console.error("[stripe webhook] handler failed", error);
    return NextResponse.json({ error: "Webhook handler failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
