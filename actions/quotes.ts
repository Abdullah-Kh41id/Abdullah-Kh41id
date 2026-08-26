"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getChannel } from "@/lib/channels";
import { hasActiveAccess } from "@/lib/billing";
import { findOrCreateCustomer } from "@/lib/customers";
import { buildQuoteEmail } from "@/lib/emails/quote-email";
import { buildTemplateVariables, scheduleFollowUps } from "@/lib/follow-ups";
import { generateQuoteSummary } from "@/lib/openai";
import { createClient } from "@/lib/supabase/server";
import type { Quote } from "@/types/database";

export interface ActionState {
  error?: string;
  summary?: string;
}

const quoteInputSchema = z.object({
  customerName: z.string().min(2, "Customer name is required"),
  customerEmail: z
    .string()
    .email("Enter a valid email")
    .optional()
    .or(z.literal(""))
    .transform((v) => (v ? v : undefined)),
  customerPhone: z.string().optional(),
  customerAddress: z.string().optional(),
  jobDescription: z.string().min(5, "Describe the job in a few words"),
  labourCost: z.coerce.number().min(0, "Labour cost must be 0 or more"),
  materialCost: z.coerce.number().min(0, "Material cost must be 0 or more"),
});

/**
 * Calls OpenAI to turn rough job notes into a polished quote summary.
 * Invoked directly (not via useActionState) from the "Generate Quote"
 * button so it can run independently of the create/send form submission.
 */
export async function generateSummaryAction(input: {
  jobDescription: string;
  labourCost: number;
  materialCost: number;
}): Promise<ActionState> {
  if (input.jobDescription.trim().length < 5) {
    return { error: "Describe the job in a few words first" };
  }

  const summary = await generateQuoteSummary(input);

  return { summary };
}

async function getBaseUrl() {
  return process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
}

async function sendQuoteAndScheduleFollowUps(
  supabase: Awaited<ReturnType<typeof createClient>>,
  quote: Quote,
  customerName: string
) {
  const [{ data: customer }, { data: profile }, { data: templates }] =
    await Promise.all([
      supabase
        .from("customers")
        .select("customer_name, email, phone, address")
        .eq("id", quote.customer_id)
        .single(),
      supabase
        .from("profiles")
        .select("company_name, email, phone, follow_ups_enabled")
        .eq("id", quote.user_id)
        .single(),
      supabase
        .from("follow_up_templates")
        .select("*")
        .eq("user_id", quote.user_id),
    ]);

  const sentAt = new Date();

  await supabase
    .from("quotes")
    .update({ status: "sent", sent_at: sentAt.toISOString() })
    .eq("id", quote.id);

  const baseUrl = await getBaseUrl();
  const quoteUrl = `${baseUrl}/q/${quote.public_token}`;

  if (customer?.email && profile) {
    const vars = buildTemplateVariables(
      { ...quote, sent_at: sentAt.toISOString() },
      { customer_name: customer.customer_name },
      { company_name: profile.company_name }
    );

    const { html, text } = buildQuoteEmail({
      customerFirstName: vars.customer_name,
      companyName: profile.company_name,
      quoteNumber: quote.quote_number,
      jobSummary: quote.ai_summary?.trim() || quote.job_description,
      labourCost: Number(quote.labour_cost),
      materialCost: Number(quote.material_cost),
      totalCost: Number(quote.total_cost),
      quoteUrl,
    });

    await getChannel("email").send({
      to: { name: customer.customer_name, email: customer.email },
      from: { companyName: profile.company_name, email: profile.email },
      subject: `Your plumbing quote #${quote.quote_number}`,
      body: text,
      html,
    });
  }

  await supabase.from("activities").insert({
    quote_id: quote.id,
    user_id: quote.user_id,
    type: "quote_sent",
    description: `Quote sent to ${customerName}`,
  });

  const followUpsEnabled =
    quote.follow_ups_enabled && profile?.follow_ups_enabled !== false;

  if (followUpsEnabled && customer && profile && templates?.length) {
    const scheduled = scheduleFollowUps({
      quote: { ...quote, sent_at: sentAt.toISOString() },
      customer,
      profile,
      templates,
      sentAt,
    });

    if (scheduled.length > 0) {
      await supabase.from("follow_ups").insert(
        scheduled.map((f) => ({
          quote_id: quote.id,
          template_id: f.template_id,
          day_offset: f.day_offset,
          send_date: f.send_date,
          message: f.message,
          status: "pending" as const,
        }))
      );
    }
  }
}

export async function createQuoteAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = quoteInputSchema.safeParse({
    customerName: formData.get("customerName"),
    customerEmail: formData.get("customerEmail"),
    customerPhone: formData.get("customerPhone"),
    customerAddress: formData.get("customerAddress"),
    jobDescription: formData.get("jobDescription"),
    labourCost: formData.get("labourCost"),
    materialCost: formData.get("materialCost"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const intent = formData.get("intent") === "send" ? "send" : "draft";
  const aiSummary = formData.get("aiSummary");

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "You must be signed in" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, subscription_status, trial_ends_at")
    .eq("id", user.id)
    .single();

  if (!profile || !hasActiveAccess(profile)) {
    return {
      error:
        "Your free trial has ended. Upgrade your plan in Settings to keep creating quotes.",
    };
  }

  const customer = await findOrCreateCustomer(supabase, user.id, {
    name: parsed.data.customerName,
    email: parsed.data.customerEmail,
    phone: parsed.data.customerPhone,
    address: parsed.data.customerAddress,
  });

  const { data: quoteNumber, error: numberError } = await supabase.rpc(
    "next_quote_number",
    { p_user_id: user.id }
  );

  if (numberError || !quoteNumber) {
    return { error: "Could not generate a quote number. Please try again." };
  }

  const { data: quote, error: quoteError } = await supabase
    .from("quotes")
    .insert({
      user_id: user.id,
      customer_id: customer.id,
      quote_number: quoteNumber,
      job_description: parsed.data.jobDescription,
      ai_summary: typeof aiSummary === "string" && aiSummary ? aiSummary : null,
      labour_cost: parsed.data.labourCost,
      material_cost: parsed.data.materialCost,
      status: "draft",
    })
    .select("*")
    .single();

  if (quoteError || !quote) {
    return { error: "Could not create the quote. Please try again." };
  }

  await supabase.from("activities").insert({
    quote_id: quote.id,
    user_id: user.id,
    type: "quote_created",
    description: `Quote #${quote.quote_number} created`,
  });

  if (intent === "send") {
    await sendQuoteAndScheduleFollowUps(supabase, quote, customer.customer_name);
  }

  revalidatePath("/dashboard");
  revalidatePath("/dashboard/quotes");
  redirect(`/dashboard/quotes/${quote.id}?created=1`);
}

export async function sendDraftQuoteAction(quoteId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("plan, subscription_status, trial_ends_at")
    .eq("id", user.id)
    .single();

  if (!profile || !hasActiveAccess(profile)) {
    return {
      error:
        "Your free trial has ended. Upgrade your plan in Settings to send quotes.",
    };
  }

  const { data: quote } = await supabase
    .from("quotes")
    .select("*")
    .eq("id", quoteId)
    .eq("user_id", user.id)
    .single();

  if (!quote) return { error: "Quote not found" };

  const { data: customer } = await supabase
    .from("customers")
    .select("customer_name")
    .eq("id", quote.customer_id)
    .single();

  await sendQuoteAndScheduleFollowUps(supabase, quote, customer?.customer_name ?? "customer");

  revalidatePath(`/dashboard/quotes/${quoteId}`);
  revalidatePath("/dashboard/quotes");
  revalidatePath("/dashboard");
  return { success: true };
}

export async function toggleQuoteFollowUpsAction(quoteId: string, enabled: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  await supabase
    .from("quotes")
    .update({ follow_ups_enabled: enabled })
    .eq("id", quoteId)
    .eq("user_id", user.id);

  if (!enabled) {
    await supabase
      .from("follow_ups")
      .update({ status: "cancelled" })
      .eq("quote_id", quoteId)
      .eq("status", "pending");
  }

  await supabase.from("activities").insert({
    quote_id: quoteId,
    user_id: user.id,
    type: "note",
    description: enabled ? "Follow-ups re-enabled for this quote" : "Follow-ups disabled for this quote",
  });

  revalidatePath(`/dashboard/quotes/${quoteId}`);
  return { success: true };
}

export async function deleteQuoteAction(quoteId: string) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  await supabase.from("quotes").delete().eq("id", quoteId).eq("user_id", user.id);

  revalidatePath("/dashboard/quotes");
  redirect("/dashboard/quotes");
}

