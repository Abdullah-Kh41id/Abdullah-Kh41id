/**
 * Channel abstraction — Phase 2 architecture.
 *
 * Every way we can contact a customer (email today; SMS, WhatsApp,
 * AI voice tomorrow) implements this interface. Follow-up scheduling
 * and sending code depends only on `NotificationChannel`, so adding a
 * new channel later means writing one new file in lib/channels and
 * registering it in lib/channels/index.ts — no changes needed to the
 * follow-up engine, database schema, or UI beyond a template field.
 */
export interface OutboundMessage {
  to: {
    name: string;
    email?: string | null;
    phone?: string | null;
  };
  subject: string;
  /** Plain-text body. Used as the email text part and by SMS/WhatsApp later. */
  body: string;
  /** Optional HTML body for email. When omitted, `body` is converted to simple HTML. */
  html?: string;
  /** Used for reply-to / branding in the message. */
  from: {
    companyName: string;
    email?: string | null;
    phone?: string | null;
  };
}

export interface ChannelSendResult {
  success: boolean;
  providerId?: string;
  error?: string;
}

export interface NotificationChannel {
  readonly id: "email" | "sms" | "whatsapp" | "voice";
  readonly enabled: boolean;
  send(message: OutboundMessage): Promise<ChannelSendResult>;
}
