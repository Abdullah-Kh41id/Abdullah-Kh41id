"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  COUNCIL_SYSTEM_PROMPT,
  councilUserPrompt,
  normalizeCouncilResponse,
  normalizeCouncilSlugs,
} from "@/lib/domain/council";
import { completeJson } from "@/lib/openai";
import { requireUser } from "@/lib/data/session";
import { addCouncilSession, getProfile } from "@/lib/data/repository";
import type { CouncilResponse } from "@/lib/domain/types";

const challengeSchema = z
  .string()
  .trim()
  .min(12, "Describe the challenge with a little more honesty.")
  .max(4000, "Shorter. One challenge is enough.");

const slugsSchema = z.array(z.string()).max(8).optional();

export async function consultCouncilAction(challenge: string, figureSlugs?: string[]) {
  const user = await requireUser();
  const parsed = challengeSchema.safeParse(challenge);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Write more." };

  const slugs = normalizeCouncilSlugs(slugsSchema.safeParse(figureSlugs).success ? figureSlugs : undefined);
  const profile = await getProfile(user.id);

  const generated = await completeJson<CouncilResponse>({
    system: COUNCIL_SYSTEM_PROMPT,
    user: councilUserPrompt({
      name: profile?.displayName ?? "the climber",
      characterSummary: profile?.characterSummary ?? null,
      challenge: parsed.data,
      slugs,
    }),
    maxTokens: 1600,
    temperature: 0.4,
  });

  const response = normalizeCouncilResponse(generated, parsed.data, slugs);
  await addCouncilSession({
    userId: user.id,
    challenge: parsed.data,
    response,
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/council");
  return { success: true as const, response };
}
