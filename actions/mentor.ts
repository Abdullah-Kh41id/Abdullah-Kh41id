"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { MENTOR_SYSTEM_PROMPT, mentorFallback, mentorUserContext } from "@/lib/domain/mentor";
import { completeText } from "@/lib/openai";
import { requireUser } from "@/lib/data/session";
import {
  addMentorMessages,
  getAssessment,
  getExpedition,
  getProfile,
  listMentorMessages,
} from "@/lib/data/repository";

export async function askMentorAction(message: string) {
  const user = await requireUser();
  const parsed = z.string().min(4, "Say a little more.").safeParse(message);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Write something." };

  const [profile, assessment, previous] = await Promise.all([
    getProfile(user.id),
    getAssessment(user.id),
    listMentorMessages(user.id),
  ]);
  if (!profile) return { error: "Profile missing." };

  const expedition = profile.currentExpeditionId
    ? await getExpedition(user.id, profile.currentExpeditionId)
    : null;

  const now = new Date().toISOString();
  const reply =
    (await completeText({
      system: MENTOR_SYSTEM_PROMPT,
      user: `Context:\n${mentorUserContext({
        profileName: profile.displayName,
        answers: assessment?.answers ?? null,
        character: assessment?.characterProfile ?? null,
        recent: previous,
        currentExpedition: expedition?.title ?? null,
      })}\n\nThe climber says:\n${parsed.data}`,
      maxTokens: 700,
    })) ??
    mentorFallback(parsed.data, {
      displayName: profile.displayName,
      characterSummary: profile.characterSummary,
    });

  await addMentorMessages(user.id, [
    { role: "user", content: parsed.data, createdAt: now },
    { role: "mentor", content: reply, createdAt: new Date().toISOString() },
  ]);
  revalidatePath("/mentor");
  return { success: true as const, reply };
}
