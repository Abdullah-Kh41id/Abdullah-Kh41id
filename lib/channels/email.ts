import { Resend } from "resend";

import type {
  ChannelSendResult,
  NotificationChannel,
  OutboundMessage,
} from "@/lib/channels/types";

let resendClient: Resend | null = null;

function getResend() {
  if (!resendClient) {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      throw new Error("Missing RESEND_API_KEY env var");
    }
    resendClient = new Resend(apiKey);
  }
  return resendClient;
}

function toHtml(body: string) {
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 16px 0;">${p.replace(/\n/g, "<br/>")}</p>`)
    .join("");

  return `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #171717; line-height: 1.55;">
    ${paragraphs}
  </div>`;
}

export const emailChannel: NotificationChannel = {
  id: "email",
  enabled: true,
  async send(message: OutboundMessage): Promise<ChannelSendResult> {
    if (!message.to.email) {
      return { success: false, error: "Customer has no email address" };
    }
    if (!process.env.RESEND_API_KEY) {
      console.warn("[email] RESEND_API_KEY not set — skipping send", {
        to: message.to.email,
        subject: message.subject,
      });
      return { success: false, error: "Email is not configured" };
    }

    try {
      const resend = getResend();
      const fromAddress =
        process.env.RESEND_FROM_EMAIL || "quotes@updates.plumberquote.ai";

      const { data, error } = await resend.emails.send({
        from: `${message.from.companyName} <${fromAddress}>`,
        to: message.to.email,
        replyTo: message.from.email || undefined,
        subject: message.subject,
        html: message.html || toHtml(message.body),
        text: message.body,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      return { success: true, providerId: data?.id };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Unknown email error",
      };
    }
  },
};
