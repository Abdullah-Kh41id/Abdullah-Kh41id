import { getChannel } from "@/lib/channels";
import { createAdminClient } from "@/lib/supabase/admin";

export interface RunFollowUpsResult {
  processed: number;
  sent: number;
  failed: number;
  skipped: number;
}

/**
 * Finds every pending follow-up due today (or overdue) and sends it.
 * Designed to be called once a day by a cron job (see
 * app/api/cron/follow-ups/route.ts) but is idempotent and safe to run
 * more often — each follow-up is only ever sent once.
 */
export async function runDueFollowUps(): Promise<RunFollowUpsResult> {
  const supabase = createAdminClient();
  const today = new Date().toISOString().slice(0, 10);

  const { data: dueFollowUps, error } = await supabase
    .from("follow_ups")
    .select(
      "*, quotes!inner(id, user_id, status, follow_ups_enabled, customer_id, quote_number, customers(customer_name, email), profiles(company_name, email, follow_ups_enabled))"
    )
    .eq("status", "pending")
    .lte("send_date", today);

  if (error) {
    console.error("[follow-ups] failed to load due follow-ups", error);
    throw error;
  }

  const result: RunFollowUpsResult = { processed: 0, sent: 0, failed: 0, skipped: 0 };

  for (const followUp of dueFollowUps ?? []) {
    result.processed += 1;

    type QuoteJoin = {
      id: string;
      user_id: string;
      status: string;
      follow_ups_enabled: boolean;
      quote_number: string;
      customers: { customer_name: string; email: string | null } | null;
      profiles: { company_name: string; email: string | null; follow_ups_enabled: boolean } | null;
    };
    const quote = followUp.quotes as unknown as QuoteJoin;

    // Quote was accepted/declined, or follow-ups were turned off after
    // scheduling — skip without marking as failed.
    if (
      !quote ||
      quote.status !== "sent" ||
      !quote.follow_ups_enabled ||
      quote.profiles?.follow_ups_enabled === false
    ) {
      await supabase.from("follow_ups").update({ status: "cancelled" }).eq("id", followUp.id);
      result.skipped += 1;
      continue;
    }

    const customerEmail = quote.customers?.email;
    if (!customerEmail) {
      await supabase
        .from("follow_ups")
        .update({ status: "failed" })
        .eq("id", followUp.id);
      result.failed += 1;
      continue;
    }

    const sendResult = await getChannel("email").send({
      to: { name: quote.customers?.customer_name ?? "Customer", email: customerEmail },
      from: {
        companyName: quote.profiles?.company_name ?? "Your plumber",
        email: quote.profiles?.email,
      },
      subject: `Re: Quote ${quote.quote_number}`,
      body: followUp.message,
    });

    if (sendResult.success) {
      await supabase
        .from("follow_ups")
        .update({ status: "sent", sent_at: new Date().toISOString() })
        .eq("id", followUp.id);

      await supabase.from("activities").insert({
        quote_id: quote.id,
        user_id: quote.user_id,
        type: "follow_up_sent",
        description: `Day ${followUp.day_offset} follow-up email sent`,
      });

      result.sent += 1;
    } else {
      await supabase.from("follow_ups").update({ status: "failed" }).eq("id", followUp.id);

      await supabase.from("activities").insert({
        quote_id: quote.id,
        user_id: quote.user_id,
        type: "follow_up_failed",
        description: `Day ${followUp.day_offset} follow-up failed to send: ${sendResult.error}`,
      });

      result.failed += 1;
    }
  }

  return result;
}
