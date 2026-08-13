import { emailChannel } from "@/lib/channels/email";
import { smsChannel } from "@/lib/channels/sms";
import type { NotificationChannel } from "@/lib/channels/types";
import { whatsappChannel } from "@/lib/channels/whatsapp";

export const channels: Record<string, NotificationChannel> = {
  email: emailChannel,
  sms: smsChannel,
  whatsapp: whatsappChannel,
};

export function getChannel(id: NotificationChannel["id"]) {
  return channels[id];
}

export * from "@/lib/channels/types";
