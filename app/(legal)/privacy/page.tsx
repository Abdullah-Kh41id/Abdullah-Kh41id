import type { Metadata } from "next";

import { LegalContact, LegalDoc } from "@/components/marketing/legal-doc";
import { APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Privacy",
  description: `How ${APP_NAME} treats the record of your climb. Placeholder pending a jurisdiction-appropriate policy before launch.`,
  robots: { index: false, follow: false },
};

export default function PrivacyPage() {
  return (
    <LegalDoc
      title="Privacy"
      lede="Last updated 26 August 2026. This is a placeholder notice, not a jurisdiction-complete privacy policy. Replace it before launch."
    >
      <h2>What we keep</h2>
      <p>
        {APP_NAME} stores the account information you provide, your assessment answers, expeditions,
        quests, brotherhood posts, and the messages you send to the Mentor and Council so the
        expedition can continue. We do not sell your inner life to advertisers.
      </p>

      <h2>Local and hosted modes</h2>
      <p>
        Without a hosted database, the expedition record can live on the machine running the
        Service. If you connect a hosted database and an AI provider, those processors see the data
        required to deliver assessment, mentorship, and council responses.
      </p>

      <h2>Brotherhoods</h2>
      <p>
        Posts you publish in a brotherhood are visible to other members of that brotherhood. Treat
        them as public within that company. Do not post information you would not stand behind.
      </p>

      <h2>Your choices</h2>
      <p>
        You may request deletion of your account and associated records. You may decline to provide
        optional details during assessment; doing so may narrow the quality of the map, not the
        dignity of the climb.
      </p>

      <h2>Children</h2>
      <p>
        {APP_NAME} is not directed at children. Do not create an account if you are not old enough
        to form a contract in your jurisdiction.
      </p>

      <LegalContact />
    </LegalDoc>
  );
}
