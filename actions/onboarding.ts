"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { buildCharacterProfile, assessmentSystemPrompt } from "@/lib/domain/assessment";
import { AGE_RANGES } from "@/lib/domain/onboarding";
import { completeJson } from "@/lib/openai";
import { requireUser } from "@/lib/data/session";
import {
  applyCharacterToProfile,
  joinBrotherhood,
  saveAssessment,
  startExpedition,
} from "@/lib/data/repository";
import type { CharacterProfile, OnboardingAnswers, Pillar } from "@/lib/domain/types";

const answersSchema = z.object({
  displayName: z.string().min(1),
  whoToday: z.string().min(8),
  whoBecome: z.string().min(8),
  ambitions: z.string().min(8),
  fears: z.string().min(8),
  helpingHabits: z.string().min(4),
  hurtingHabits: z.string().min(4),
  avoidedChallenge: z.string().min(4),
  responsibilities: z.string().min(4),
  growthPillar: z.enum(["mind", "body", "spirit"]),
  profession: z.string().min(1),
  ageRange: z.enum(AGE_RANGES),
  location: z.string().min(2),
  faith: z.string().min(1),
  expeditionSlug: z.string().min(1),
});

export async function completeOnboardingAction(raw: OnboardingAnswers): Promise<
  | { error: string }
  | { success: true; expeditionId: string }
> {
  const parsed = answersSchema.safeParse(raw);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Please complete every question." };
  }

  const user = await requireUser();
  const fallback = buildCharacterProfile(parsed.data);

  const generated = await completeJson<Partial<CharacterProfile>>({
    system: assessmentSystemPrompt(),
    user: JSON.stringify(parsed.data, null, 2),
    maxTokens: 1400,
  });

  const character: CharacterProfile = {
    ...fallback,
    ...generated,
    strengths: generated?.strengths?.length ? generated.strengths : fallback.strengths,
    weaknesses: generated?.weaknesses?.length ? generated.weaknesses : fallback.weaknesses,
    priorities: generated?.priorities?.length ? generated.priorities : fallback.priorities,
    growthMap: generated?.growthMap ?? fallback.growthMap,
    recommendedBrotherhoodSlug: fallback.recommendedBrotherhoodSlug,
    mindScore: fallback.mindScore,
    bodyScore: fallback.bodyScore,
    spiritScore: fallback.spiritScore,
  };

  await saveAssessment({
    userId: user.id,
    answers: parsed.data,
    characterProfile: character,
  });
  await applyCharacterToProfile(user.id, parsed.data, character);
  const expedition = await startExpedition({
    userId: user.id,
    slug: parsed.data.expeditionSlug,
    why: parsed.data.avoidedChallenge,
  });
  if (!expedition) return { error: "Could not begin that expedition." };
  await joinBrotherhood(user.id, character.recommendedBrotherhoodSlug);

  revalidatePath("/", "layout");
  return { success: true, expeditionId: expedition.id };
}

export type { Pillar };
