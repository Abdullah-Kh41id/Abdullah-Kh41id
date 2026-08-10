import type { ChannelSendResult, NotificationChannel } from "@/lib/channels/types";
import { FEATURE_FLAGS } from "@/lib/config";

/**
 * Phase 2 — SMS follow-ups (e.g. via Twilio).
 * Not implemented in the MVP. Flip FEATURE_FLAGS.smsFollowUps once a
 * provider is wired up, and implement `send` below.
 */
export const smsChannel: NotificationChannel = {
  id: "sms",
  enabled: FEATURE_FLAGS.smsFollowUps,
  async send(): Promise<ChannelSendResult> {
    return { success: false, error: "SMS follow-ups are not available yet" };
  },
};
