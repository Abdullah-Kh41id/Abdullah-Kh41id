import { COUNCIL_DEFAULT_SLUGS, FIGURES, getFigure } from "@/lib/domain/figures";
import type { CouncilResponse, Figure } from "@/lib/domain/types";

export const COUNCIL_SYSTEM_PROMPT = `You are the Council of Wisdom for ANTISTAGNANT.

The user brings a real challenge. Respond as a council of historical figures — not as fan fiction, not as idol worship, not as cartoon accents. Extract how each mind would approach the problem, then synthesise.

You will be given dossiers: principles, lessons, mistakes, and a decision framework for each figure. Stay inside those methods. Do not invent biography. Do not flatter the user. Do not talk about destiny.

Return ONLY valid JSON:
{
  "perspectives": [
    { "figure": "Full name", "counsel": "2-4 sentences, practical, in the register of that thinker's method" }
  ],
  "sharedPrinciples": ["3-5 principles the figures would agree on"],
  "nextAction": "one specific action the user can take within 24 hours",
  "reflection": "one sharp question they should sit with"
}

Be profound and actionable. No hype. Principles, not costumes. The next action must be physical or social if possible — a conversation, a page, a session, a message, a repair.`;

export const COUNCIL_CHALLENGES = [
  {
    label: "The unsent offer",
    text: "I am afraid of starting in public. I keep polishing the product instead of speaking to people who have the problem.",
  },
  {
    label: "The avoided conversation",
    text: "I know the conversation I need to have. I have rehearsed it for weeks and still have not had it.",
  },
  {
    label: "The unfinished work",
    text: "I start well and do not finish. Curiosity is becoming a way to avoid the last ten percent.",
  },
  {
    label: "The soft week",
    text: "Comfort has started to dissolve the discipline that built the last good season of my life.",
  },
] as const;

const FIGURE_SLUGS = new Set(FIGURES.map((figure) => figure.slug));

export function normalizeCouncilSlugs(slugs: string[] | null | undefined): string[] {
  const unique: string[] = [];
  for (const slug of slugs ?? []) {
    if (!FIGURE_SLUGS.has(slug)) continue;
    if (!unique.includes(slug)) unique.push(slug);
    if (unique.length >= 5) break;
  }
  if (unique.length >= 2) return unique;
  return [...COUNCIL_DEFAULT_SLUGS];
}

export function slugForFigureName(name: string) {
  const lower = name.trim().toLowerCase();
  return FIGURES.find((figure) => figure.name.toLowerCase() === lower)?.slug ?? null;
}

export function councilDossier(slugs: string[]) {
  return normalizeCouncilSlugs(slugs).map((slug) => {
    const figure = getFigure(slug) ?? FIGURES[0];
    return {
      slug: figure.slug,
      name: figure.name,
      epithet: figure.epithet,
      principles: figure.principles,
      lessons: figure.lessons,
      mistakes: figure.mistakes,
      framework: figure.framework,
      extractPrompt: figure.extractPrompt,
    };
  });
}

export function councilUserPrompt(input: {
  name: string;
  characterSummary: string | null;
  challenge: string;
  slugs: string[];
}) {
  const slugs = normalizeCouncilSlugs(input.slugs);
  return [
    `The climber is ${input.name}.`,
    input.characterSummary ? `Character: ${input.characterSummary}` : null,
    `Challenge:\n${input.challenge.trim()}`,
    `Sit these figures only:\n${JSON.stringify(councilDossier(slugs), null, 2)}`,
    "Use their real methods. Do not add extra figures. Do not costume them.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

function clip(text: string, max = 160) {
  const compact = text.trim().replace(/\s+/g, " ");
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max).trim()}…`;
}

function principleIndex(challenge: string, figure: Figure) {
  const lower = challenge.toLowerCase();
  if (/comfort|lazy|luxury|soft|delay|procrast/.test(lower)) {
    return Math.min(1, figure.principles.length - 1);
  }
  if (/people|conflict|team|forgiv|bitter|lead|power/.test(lower)) {
    return Math.min(2, figure.principles.length - 1);
  }
  return 0;
}

function counselFromFigure(figure: Figure, challenge: string): string {
  const difficulty = clip(challenge);
  const index = principleIndex(challenge, figure);
  const principle = figure.principles[index] ?? figure.principles[0];
  const stepA = figure.framework.steps[0];
  const stepB = figure.framework.steps[1] ?? figure.framework.steps[0];
  const lesson = figure.lessons[0];
  const mistake = figure.mistakes[0];

  return `${principle.title}. ${principle.body} On "${difficulty}", begin with ${figure.framework.title}: ${stepA} Then ${stepB} ${lesson} Watch the familiar failure: ${mistake}`;
}

function nextActionFor(challenge: string): string {
  const lower = challenge.toLowerCase();
  if (/customer|business|launch|sell|offer/.test(lower)) {
    return "Write the offer in five honest sentences. Send it to one real person who has the problem before tonight.";
  }
  if (/conversation|speak|tell|confront|avoided/.test(lower)) {
    return "Write the conversation in six lines. Have it, or send the shorter version, within 24 hours.";
  }
  if (/finish|unfinished|last|complete|ship/.test(lower)) {
    return "Name the unfinished piece in one sentence. Work on it for twenty-five minutes with the phone in another room, and stop only when a visible increment exists.";
  }
  if (/train|body|sleep|health/.test(lower)) {
    return "Put a forty-minute session on today's calendar and keep it. Set a fixed sleep hour tonight.";
  }
  return "Write the challenge in one sentence, the avoided action in a second, and complete that action for twenty-five minutes before tonight.";
}

function reflectionFor(challenge: string, slugs: string[]): string {
  const figure = getFigure(slugs[0] ?? COUNCIL_DEFAULT_SLUGS[0]);
  if (/comfort|disciplin|habit/.test(challenge.toLowerCase()) && figure) {
    return figure.extractPrompt;
  }
  return (
    figure?.extractPrompt ??
    "If a serious ancestor were watching this week of your life, what would they say you are pretending not to know?"
  );
}

export function councilFallback(challenge: string, slugs: string[] = [...COUNCIL_DEFAULT_SLUGS]): CouncilResponse {
  const chosen = normalizeCouncilSlugs(slugs);
  const perspectives = chosen.map((slug) => {
    const figure = getFigure(slug) ?? FIGURES[0];
    return {
      figure: figure.name,
      counsel: counselFromFigure(figure, challenge),
    };
  });

  return {
    perspectives,
    sharedPrinciples: [
      "Name the facts without the story that makes you the victim or the hero.",
      "Take a small public step before you redesign your identity.",
      "Do not outsource the decision to a feeling that has not yet arrived.",
      "Keep the body in the work — walk, train, or sit still before you announce a plan.",
    ],
    nextAction: nextActionFor(challenge),
    reflection: reflectionFor(challenge, chosen),
  };
}

export function normalizeCouncilResponse(
  raw: unknown,
  challenge: string,
  slugs: string[] = [...COUNCIL_DEFAULT_SLUGS]
): CouncilResponse {
  const fallback = councilFallback(challenge, slugs);
  if (!raw || typeof raw !== "object") return fallback;
  const value = raw as Partial<CouncilResponse>;
  const perspectives = Array.isArray(value.perspectives)
    ? value.perspectives
        .map((item) => {
          if (!item || typeof item !== "object") return { figure: "", counsel: "" };
          const row = item as { figure?: unknown; counsel?: unknown };
          return {
            figure: typeof row.figure === "string" ? row.figure.trim() : "",
            counsel: typeof row.counsel === "string" ? row.counsel.trim() : "",
          };
        })
        .filter((item) => item.figure.length >= 2 && item.counsel.length >= 40)
    : [];
  const shared = Array.isArray(value.sharedPrinciples)
    ? value.sharedPrinciples
        .map((item) => (typeof item === "string" ? item.trim() : ""))
        .filter((item) => item.length >= 12)
        .slice(0, 6)
    : [];
  const nextAction = typeof value.nextAction === "string" ? value.nextAction.trim() : "";
  const reflection = typeof value.reflection === "string" ? value.reflection.trim() : "";

  if (perspectives.length < 2) return fallback;

  return {
    perspectives,
    sharedPrinciples: shared.length >= 3 ? shared : fallback.sharedPrinciples,
    nextAction: nextAction.length >= 12 ? nextAction : fallback.nextAction,
    reflection: reflection.length >= 12 ? reflection : fallback.reflection,
  };
}
