import { recommendBrotherhoodSlug } from "@/lib/domain/brotherhoods";
import type { CharacterProfile, OnboardingAnswers, Pillar } from "@/lib/domain/types";
import { clamp } from "@/lib/utils";

function firstSentence(text: string) {
  const trimmed = text.trim().replace(/\s+/g, " ");
  const match = trimmed.match(/^[^.!?]+[.!?]?/);
  return (match?.[0] ?? trimmed).slice(0, 220);
}

function extractPhrases(text: string, fallback: string[]) {
  const parts = text
    .split(/[,.;\n]/)
    .map((part) => part.trim())
    .filter((part) => part.length > 8 && part.length < 90)
    .slice(0, 3);
  return parts.length > 0 ? parts : fallback;
}

function pillarScores(answers: OnboardingAnswers) {
  const neglected = answers.growthPillar;
  const base: Record<Pillar, number> = { mind: 46, body: 44, spirit: 45 };
  base[neglected] = 28;
  if (/read|writ|learn|study|code|strateg/i.test(answers.helpingHabits)) base.mind += 8;
  if (/train|run|walk|lift|sleep|hike/i.test(answers.helpingHabits)) base.body += 8;
  if (/pray|faith|journal|serv|honest|family/i.test(answers.helpingHabits)) base.spirit += 8;
  if (/scroll|delay|drink|avoid|binge/i.test(answers.hurtingHabits)) {
    base.spirit -= 4;
    base.mind -= 3;
  }
  return {
    mind: clamp(base.mind, 18, 72),
    body: clamp(base.body, 18, 72),
    spirit: clamp(base.spirit, 18, 72),
  };
}

export function buildCharacterProfile(answers: OnboardingAnswers): CharacterProfile {
  const scores = pillarScores(answers);
  const name = answers.displayName.trim() || "Climber";
  const neglected = answers.growthPillar;

  const titles: Record<Pillar, string[]> = {
    mind: ["The Unfinished Scholar", "The Clear Mind in Training", "The Strategist Who Must Act"],
    body: ["The Body Being Reclaimed", "The Athlete of Duty", "The Strength Not Yet Kept"],
    spirit: ["The Steward in Formation", "The Conscience Returning", "The Person Who Will Not Drift"],
  };
  const titleIndex = Math.abs(name.length + answers.whoBecome.length) % 3;
  const title = titles[neglected][titleIndex];

  const strengths = extractPhrases(answers.helpingHabits, [
    "You already know what helps you — the work is to protect it.",
    "There is a serious person in you who shows up in fragments.",
    "You can tell the truth when you stop performing.",
  ]);
  const weaknesses = extractPhrases(answers.hurtingHabits, [
    "Comfort is still negotiating with your calendar.",
    "Avoidance is wearing the mask of 'not yet'.",
    "Stimulation is standing in for meaning.",
  ]);

  const priorities = [
    `Face this: ${firstSentence(answers.avoidedChallenge)}`,
    `Grow ${neglected} without abandoning the other two pillars.`,
    `Keep the responsibilities you named — ${firstSentence(answers.responsibilities)} — as the reason, not the excuse.`,
  ];

  const summary = `${name} is not starting from zero. Today: ${firstSentence(answers.whoToday)} The aim is clearer than the habits: ${firstSentence(answers.whoBecome)} Ambition is present — ${firstSentence(answers.ambitions)} — and so is fear: ${firstSentence(answers.fears)} The neglected pillar is ${neglected}. The first expedition is not a brand. It is a way to stop circling the challenge you already named.`;

  return {
    title,
    summary,
    strengths,
    weaknesses,
    priorities,
    growthMap: {
      mind:
        neglected === "mind"
          ? "Mind is the bottleneck. Less consumption, more making, more conversations that cost you something."
          : "Keep the intellect in service of action. Read to change a behaviour this week, not to feel informed.",
      body:
        neglected === "body"
          ? "The body has been treated as optional. Strength, sleep, and food must become non-negotiable — not as aesthetics, as capacity."
          : "Do not let the mind's project starve the body. A tired nervous system will sabotage the expedition.",
      spirit:
        neglected === "spirit"
          ? "Character is the missing architecture. Integrity, attention, and service will determine whether the rest of this is vanity."
          : "Keep a vertical axis. Success that hollows you out is just a more expensive stagnation.",
    },
    recommendedBrotherhoodSlug: recommendBrotherhoodSlug(
      answers.profession,
      answers.growthPillar,
      answers.faith
    ),
    mindScore: scores.mind,
    bodyScore: scores.body,
    spiritScore: scores.spirit,
  };
}

export function assessmentSystemPrompt() {
  return `You are the assessment intelligence of ANTISTAGNANT, an operating system for human excellence.
You are a wise, calm, practical mentor. Never cheesy. Never fake. Never hype.
Return ONLY valid JSON matching this shape:
{
  "title": "short earned epithet, not a superhero name",
  "summary": "2-3 paragraphs, second person or using their name, honest, specific to their answers",
  "strengths": ["three concrete strengths drawn from their words"],
  "weaknesses": ["three precise weaknesses, not insults"],
  "priorities": ["three development priorities for the next 30 days"],
  "growthMap": {
    "mind": "one paragraph",
    "body": "one paragraph",
    "spirit": "one paragraph"
  }
}
Balance the three pillars. Do not flatter. Do not despair. Challenge them to take responsibility.`;
}
