"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { COUNCIL_SYSTEM_PROMPT, councilFallback } from "@/lib/domain/council";
import { COUNCIL_DEFAULT_SLUGS } from "@/lib/domain/figures";
import { completeJson } from "@/lib/openai";
import { requireUser } from "@/lib/data/session";
import { addCouncilSession, getProfile } from "@/lib/data/repository";
import type { CouncilResponse } from "@/lib/domain/types";

export async function consultCouncilAction(challenge: string) {
  const user = await requireUser();
  const parsed = z.string().min(12, "Describe the challenge with a little more honesty.").safeParse(challenge);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Write more." };

  const profile = await getProfile(user.id);
  const generated = await completeJson<CouncilResponse>({
    system: COUNCIL_SYSTEM_PROMPT,
    user: `The climber is ${profile?.displayName ?? "unknown"}. Character: ${profile?.characterSummary ?? ""}.\nChallenge:\n${parsed.data}\n\nFigures to include: ${COUNCIL_DEFAULT_SLUGS.join(", ")}. You may add one more if it is clearly relevant.`,
    maxTokens: 1400,
  });

  const response = generated?.perspectives?.length ? generated : councilFallback(parsed.data);
  await addCouncilSession({
    userId: user.id,
    challenge: parsed.data,
    response,
    createdAt: new Date().toISOString(),
  });
  revalidatePath("/council");
  return { success: true as const, response };
}
