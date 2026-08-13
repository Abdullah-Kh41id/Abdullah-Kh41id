import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { APP_NAME } from "@/lib/config";

export const metadata = {
  title: `Terms of Service — ${APP_NAME}`,
};

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Last updated: placeholder — replace with your actual effective date.
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-foreground/90">
          <p>
            <strong>
              This is placeholder legal content, not legal advice.
            </strong>{" "}
            Before accepting real customers or real payments, replace this
            page with Terms of Service reviewed by a qualified lawyer in
            your jurisdiction. At minimum it should cover the sections
            below.
          </p>

          <section>
            <h2 className="text-lg font-semibold">1. The service</h2>
            <p className="mt-2">
              {APP_NAME} (&ldquo;we&rdquo;, &ldquo;us&rdquo;) provides
              software that helps tradespeople create quotes and automate
              customer follow-up (&ldquo;the Service&rdquo;). By creating
              an account you agree to these Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">2. Accounts &amp; trials</h2>
            <p className="mt-2">
              New accounts receive a free trial. After the trial ends,
              continued use requires an active paid subscription. We may
              suspend access for non-payment, abuse, or violation of these
              Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">3. Billing</h2>
            <p className="mt-2">
              Subscriptions are billed in advance on a recurring basis via
              our payment processor (Stripe) and renew automatically until
              cancelled. You can cancel or change your plan at any time
              from your billing settings.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">4. Customer communications</h2>
            <p className="mt-2">
              You are responsible for the accuracy of quotes and messages
              sent to your customers through the Service, including
              automated follow-up emails, and for complying with
              applicable marketing/communications laws (e.g. spam and
              consent requirements) in your jurisdiction.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">5. Acceptable use</h2>
            <p className="mt-2">
              You agree not to misuse the Service, including attempting to
              access data belonging to other accounts, reverse engineering
              the Service, or using it to send unlawful or abusive
              communications.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">6. Disclaimers &amp; liability</h2>
            <p className="mt-2">
              The Service is provided &ldquo;as is&rdquo; without
              warranties of any kind. To the maximum extent permitted by
              law, we are not
              liable for indirect, incidental, or consequential damages
              arising from your use of the Service.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-semibold">7. Contact</h2>
            <p className="mt-2">
              Questions about these Terms? Contact us at{" "}
              <a href="mailto:support@example.com" className="text-primary underline">
                support@example.com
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
