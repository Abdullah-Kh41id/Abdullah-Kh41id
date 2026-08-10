import { addDays, format } from "date-fns";

import type { Customer, FollowUpTemplate, Profile, Quote } from "@/types/database";
import { formatCurrency, formatDate } from "@/lib/utils";

export interface TemplateVariables {
  customer_name: string;
  job_description: string;
  quote_number: string;
  total_cost: string;
  sent_date: string;
  company_name: string;
}

export function buildTemplateVariables(
  quote: Quote,
  customer: Pick<Customer, "customer_name">,
  profile: Pick<Profile, "company_name">
): TemplateVariables {
  return {
    customer_name: customer.customer_name.split(" ")[0] || customer.customer_name,
    job_description: quote.job_description,
    quote_number: quote.quote_number,
    total_cost: formatCurrency(quote.total_cost),
    sent_date: quote.sent_at ? formatDate(quote.sent_at) : formatDate(new Date()),
    company_name: profile.company_name,
  };
}

export function renderTemplate(template: string, vars: TemplateVariables): string {
  return template.replace(/{{\s*(\w+)\s*}}/g, (match, key: string) => {
    return key in vars ? vars[key as keyof TemplateVariables] : match;
  });
}

export interface ScheduledFollowUp {
  day_offset: number;
  template_id: string;
  send_date: string;
  message: string;
}

/**
 * Builds the Day 2 / Day 5 / Day 10 follow-up schedule for a quote that
 * has just been sent. Disabled templates are skipped, and messages are
 * fully rendered up-front so future template edits don't retroactively
 * change already-scheduled follow-ups.
 */
export function scheduleFollowUps({
  quote,
  customer,
  profile,
  templates,
  sentAt = new Date(),
}: {
  quote: Quote;
  customer: Pick<Customer, "customer_name">;
  profile: Pick<Profile, "company_name">;
  templates: FollowUpTemplate[];
  sentAt?: Date;
}): ScheduledFollowUp[] {
  const vars = buildTemplateVariables(
    { ...quote, sent_at: sentAt.toISOString() },
    customer,
    profile
  );

  return templates
    .filter((t) => t.enabled)
    .sort((a, b) => a.day_offset - b.day_offset)
    .map((template) => ({
      day_offset: template.day_offset,
      template_id: template.id,
      send_date: format(addDays(sentAt, template.day_offset), "yyyy-MM-dd"),
      message: renderTemplate(template.message, vars),
    }));
}
