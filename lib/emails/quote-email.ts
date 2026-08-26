import { escapeHtml, escapeHtmlMultiline } from "@/lib/emails/html";
import { formatCurrency } from "@/lib/utils";

export interface QuoteEmailInput {
  customerFirstName: string;
  companyName: string;
  quoteNumber: string;
  jobSummary: string;
  labourCost: number;
  materialCost: number;
  totalCost: number;
  quoteUrl: string;
}

/**
 * Initial "here's your quote" email. The customer should be able to read
 * the job wording and prices in the inbox, then tap Accept or Decline.
 *
 * Accept/Decline are links to the public quote page (GET). We never
 * accept/decline via GET — email scanners prefetch links and would
 * otherwise confirm quotes by accident. One tap on the page submits
 * the real Accept/Decline action.
 */
export function buildQuoteEmail(input: QuoteEmailInput): { html: string; text: string } {
  const name = escapeHtml(input.customerFirstName);
  const company = escapeHtml(input.companyName);
  const quoteNumber = escapeHtml(input.quoteNumber);
  const summary = escapeHtmlMultiline(input.jobSummary);
  const labour = escapeHtml(formatCurrency(input.labourCost));
  const materials = escapeHtml(formatCurrency(input.materialCost));
  const total = escapeHtml(formatCurrency(input.totalCost));
  const quoteUrl = escapeHtml(input.quoteUrl);
  const acceptUrl = escapeHtml(`${input.quoteUrl}?intent=accept#respond`);
  const declineUrl = escapeHtml(`${input.quoteUrl}?intent=decline#respond`);

  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; color: #171717; line-height: 1.55;">
    <p style="margin: 0 0 16px 0;">Hi ${name},</p>
    <p style="margin: 0 0 24px 0;">Here's your quote from <strong>${company}</strong> (${quoteNumber}). The full details are below — you can accept or decline with one tap.</p>

    <div style="border: 1px solid #e5e5e5; border-radius: 12px; padding: 20px 24px; margin: 0 0 24px 0;">
      <p style="margin: 0 0 8px 0; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; text-transform: uppercase; color: #737373;">Job details</p>
      <p style="margin: 0 0 20px 0;">${summary}</p>

      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse: collapse; font-size: 14px;">
        <tr>
          <td style="padding: 6px 0; color: #737373;">Labour</td>
          <td style="padding: 6px 0; text-align: right;">${labour}</td>
        </tr>
        <tr>
          <td style="padding: 6px 0; color: #737373;">Materials</td>
          <td style="padding: 6px 0; text-align: right;">${materials}</td>
        </tr>
        <tr>
          <td colspan="2" style="padding: 8px 0 0 0; border-top: 1px solid #e5e5e5;"></td>
        </tr>
        <tr>
          <td style="padding: 10px 0 0 0; font-size: 16px; font-weight: 700;">Total</td>
          <td style="padding: 10px 0 0 0; text-align: right; font-size: 16px; font-weight: 700;">${total}</td>
        </tr>
      </table>
    </div>

    <table role="presentation" cellpadding="0" cellspacing="0" style="margin: 0 0 24px 0;">
      <tr>
        <td style="padding-right: 12px;">
          <a href="${acceptUrl}" style="display: inline-block; background: #2563eb; color: #ffffff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 20px; border-radius: 8px;">Accept Quote</a>
        </td>
        <td>
          <a href="${declineUrl}" style="display: inline-block; background: #ffffff; color: #171717; text-decoration: none; font-weight: 600; font-size: 14px; padding: 12px 20px; border-radius: 8px; border: 1px solid #d4d4d4;">Decline Quote</a>
        </td>
      </tr>
    </table>

    <p style="margin: 0 0 8px 0; font-size: 13px; color: #737373;">
      Or view the quote in your browser: <a href="${quoteUrl}" style="color: #2563eb;">${quoteUrl}</a>
    </p>
    <p style="margin: 0;">Thanks,<br/>${company}</p>
  </div>`.trim();

  const text = [
    `Hi ${input.customerFirstName},`,
    ``,
    `Here's your quote from ${input.companyName} (${input.quoteNumber}).`,
    ``,
    `Job details`,
    input.jobSummary,
    ``,
    `Labour: ${formatCurrency(input.labourCost)}`,
    `Materials: ${formatCurrency(input.materialCost)}`,
    `Total: ${formatCurrency(input.totalCost)}`,
    ``,
    `Accept: ${input.quoteUrl}?intent=accept#respond`,
    `Decline: ${input.quoteUrl}?intent=decline#respond`,
    ``,
    `Thanks,`,
    input.companyName,
  ].join("\n");

  return { html, text };
}
