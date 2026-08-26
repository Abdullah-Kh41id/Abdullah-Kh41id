import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { APP_NAME } from "@/lib/config";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader solid />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-16 sm:px-6">
        <h1 className="text-4xl">Privacy</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Placeholder — replace with a jurisdiction-appropriate privacy policy before launch.
        </p>
        <div className="mt-8 space-y-5 text-sm leading-relaxed text-foreground/90">
          <p>
            {APP_NAME} stores the account information you provide, your assessment answers, quests, and
            the messages you send to the Mentor and Council so the expedition can continue. We do not sell
            your inner life to advertisers.
          </p>
          <p>
            If you connect a hosted database and AI provider, those processors see the data required to
            deliver the Service. You may request deletion of your account and associated records.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
