import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { APP_NAME } from "@/lib/config";

export const metadata = {
  title: `Privacy Policy — ${APP_NAME}`,
};

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: placeholder — replace with your actual effective date.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
          <p>
            <strong>
              This is placeholder legal content, not legal advice.
            </strong>{" "}
            Before accepting real customers, replace this page with a
            Privacy Policy reviewed by a qualified lawyer, tailored to the
            jurisdictions you operate in (e.g. GDPR in the UK/EU, or your
            local equivalent). It should accurately describe what this
            application actually does with data — the summary below
            reflects the current implementation.
          </p>

          <section>
            <h2 className="text-lg font-semibold">Data we process</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Account data: business name, contact name, phone, email.</li>
              <li>
                Customer data you enter: your customers&apos; names,
                emails, phone numbers, and addresses, stored to generate
                and send quotes on your behalf.
              </li>
              <li>
                Quote content, including job descriptions and AI-generated
                summaries (processed via OpenAI to produce quote wording).
              </li>
              <li>
                Billing data: subscription plan and status. Payment card
                details are handled entirely by Stripe and never touch our
                servers.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Sub-processors</h2>
            <p className="mt-2">
              We use the following third-party services to operate {APP_NAME}:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>Supabase — database, authentication.</li>
              <li>OpenAI — generating professional quote wording.</li>
              <li>Resend — sending quote and follow-up emails.</li>
              <li>Stripe — subscription billing and payment processing.</li>
              <li>Vercel — application hosting.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Data retention &amp; deletion</h2>
            <p className="mt-2">
              We retain account and quote data for as long as your account
              is active. You can request deletion of your account and
              associated data by contacting us.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">Contact</h2>
            <p className="mt-2">
              Questions about this policy or your data? Contact us at{" "}
              <a href="mailto:privacy@example.com" className="text-primary underline">
                privacy@example.com
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
