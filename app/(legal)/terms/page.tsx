import type { Metadata } from "next";

import { LegalContact, LegalDoc } from "@/components/marketing/legal-doc";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of use for ${APP_NAME}. Placeholder pending counsel review before a public launch.`,
  robots: { index: false, follow: false },
};

export default function TermsPage() {
  return (
    <LegalDoc
      title="Terms of Service"
      lede="Last updated 26 August 2026. This is placeholder legal language, not counsel-reviewed terms. Replace it before a public launch or before taking payment."
    >
      <h2>The service</h2>
      <p>
        {APP_NAME} provides tools for personal development, community, and reflection — assessment,
        expeditions, quests, brotherhoods, a mentor, and a council of wisdom. By creating an account
        you agree to use the Service lawfully, to treat other members with dignity, and not to
        attempt to access data that is not yours.
      </p>

      <h2>What this is not</h2>
      <p>
        Mentorship, assessments, and council responses are educational. They are not medical, legal,
        financial, therapeutic, or spiritual professional advice. Momentum is a record of work, not
        a clinical score. You remain responsible for your actions in the real world.
      </p>

      <h2>Accounts</h2>
      <p>
        You are responsible for the accuracy of what you provide and for keeping your sign-in
        private. You may request deletion of your account. We may suspend accounts that harm other
        climbers, abuse the Service, or violate the law.
      </p>

      <h2>Brotherhoods</h2>
      <p>
        Brotherhoods are for accountability, not spectacle. Do not harass, impersonate, or publish
        another person&apos;s private life. Wins and failures may be shared; cruelty may not.
      </p>

      <h2>Acceptable use</h2>
      <ul>
        <li>No scraping, reverse engineering, or interfering with the Service.</li>
        <li>No automated abuse of Mentor or Council features.</li>
        <li>No content that is unlawful, hateful, or sexually exploitative.</li>
      </ul>

      <h2>Limitation</h2>
      <p>
        To the fullest extent permitted by law, {APP_NAME} is provided as-is. We do not warrant that
        the climb will be comfortable, or that the software will be uninterrupted. Your outcomes
        remain yours.
      </p>

      <LegalContact />
    </LegalDoc>
  );
}
