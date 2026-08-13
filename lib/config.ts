/**
 * App-wide constants and feature flags.
 *
 * FEATURE_FLAGS gates Phase 2 functionality that is architected for
 * (see lib/channels/*) but intentionally NOT implemented in the MVP.
 * Flip a flag on once the corresponding channel/provider is built.
 */
export const APP_NAME = "PlumberQuote AI";

export const FOLLOW_UP_SCHEDULE_DAYS = [2, 5, 10] as const;

export const FEATURE_FLAGS = {
  smsFollowUps: false,
  whatsappFollowUps: false,
  aiVoiceAssistant: false,
  bookingCalendar: false,
  invoiceGeneration: false,
  // Stripe subscription billing is implemented — see lib/billing.ts,
  // lib/stripe.ts, actions/billing.ts, and app/api/webhooks/stripe.
  paymentCollection: true,
} as const;
