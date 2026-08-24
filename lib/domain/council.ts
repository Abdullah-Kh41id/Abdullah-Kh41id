import { COUNCIL_DEFAULT_SLUGS, FIGURES, getFigure } from "@/lib/domain/figures";
import type { CouncilResponse } from "@/lib/domain/types";

export const COUNCIL_SYSTEM_PROMPT = `You are the Council of Wisdom for ANTISTAGNANT.

The user brings a real challenge. Respond as a council of historical figures — not as fan fiction, not as idol worship. Extract how each mind would approach the problem, then synthesise.

Return ONLY valid JSON:
{
  "perspectives": [
    { "figure": "Full name", "counsel": "2-4 sentences, practical, in the register of that thinker's method, never a cartoon accent" }
  ],
  "sharedPrinciples": ["3-5 principles the figures would agree on"],
  "nextAction": "one specific action the user can take within 24 hours",
  "reflection": "one sharp question they should sit with"
}

Be profound and actionable. No hype. No destiny talk. Principles, not costumes.`;

export function councilFallback(challenge: string, slugs: string[] = [...COUNCIL_DEFAULT_SLUGS]): CouncilResponse {
  const perspectives = slugs.map((slug) => {
    const figure = getFigure(slug) ?? FIGURES[0];
    return {
      figure: figure.name,
      counsel: `${figure.principles[0]?.body ?? ""} Apply it to this: "${challenge.trim()}". ${figure.framework.steps[0]} Then ${figure.framework.steps[2] ?? figure.framework.steps[1]}.`,
    };
  });

  const shared = [
    "Name the facts without the story that makes you the victim or the hero.",
    "Take a small public step before you redesign your identity.",
    "Do not outsource the decision to a feeling that has not yet arrived.",
    "Keep the body in the work — walk, train, or sit still before you announce a plan.",
  ];

  return {
    perspectives,
    sharedPrinciples: shared,
    nextAction:
      "Write the challenge in one sentence, the avoided action in a second, and complete that action for twenty-five minutes before tonight.",
    reflection: "If a serious ancestor were watching this week of your life, what would they say you are pretending not to know?",
  };
}
