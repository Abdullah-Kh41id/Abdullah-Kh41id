import type { ChannelSendResult, NotificationChannel } from "@/lib/channels/types";
import { FEATURE_FLAGS } from "@/lib/config";

/**
 * Phase 2 — WhatsApp follow-ups (e.g. via WhatsApp Business Cloud API).
 * Not implemented in the MVP. Flip FEATURE_FLAGS.whatsappFollowUps once
 * a provider is wired up, and implement `send` below.
 */
export const whatsappChannel: NotificationChannel = {
  id: "whatsapp",
  enabled: FEATURE_FLAGS.whatsappFollowUps,
  async send(): Promise<ChannelSendResult> {
    return {
      success: false,
      error: "WhatsApp follow-ups are not available yet",
    };
  },
};
