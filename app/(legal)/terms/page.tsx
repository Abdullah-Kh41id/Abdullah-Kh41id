import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { APP_NAME } from "@/lib/config";

export const metadata = { title: "Terms of Service" };

export default function TermsPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader solid />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-4xl">Terms of Service</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Placeholder — replace with counsel-reviewed terms before a public launch.
        </p>
        <div className="mt-8 space-y-5 text-sm leading-relaxed text-foreground/90">
          <p>
            {APP_NAME} provides tools for personal development, community, and reflection. By creating an
            account you agree to use the Service lawfully, to treat other members with dignity, and not to
            attempt to access data that is not yours.
          </p>
          <p>
            Mentorship, assessments, and council responses are educational. They are not medical, legal,
            financial, or spiritual professional advice. You remain responsible for your actions in the
            real world.
          </p>
          <p>
            Contact:{" "}
            <a className="text-accent underline" href="mailto:steward@antistagnant.com">
              steward@antistagnant.com
            </a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
