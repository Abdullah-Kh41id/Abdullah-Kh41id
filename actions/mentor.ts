"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  MENTOR_SYSTEM_PROMPT,
  coerceMentorReply,
  formatMentorReply,
  mentorFallback,
  mentorUserContext,
  parseMentorReply,
} from "@/lib/domain/mentor";
import { completeText } from "@/lib/openai";
import { requireUser } from "@/lib/data/session";
import {
  addMentorMessages,
  getAssessment,
  getExpedition,
  getProfile,
  listMentorMessages,
} from "@/lib/data/repository";

const messageSchema = z
  .string()
  .trim()
  .min(8, "Say a little more. Bring a real difficulty, not a greeting.")
  .max(4000, "Shorter. One difficulty is enough.");

export async function askMentorAction(message: string) {
  const user = await requireUser();
  const parsed = messageSchema.safeParse(message);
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

  const context = {
    displayName: profile.displayName,
    characterSummary: profile.characterSummary,
    characterTitle: profile.characterTitle,
    priorities: profile.priorities,
    weaknesses: profile.weaknesses,
    expeditionTitle: expedition?.title ?? null,
  };

  const fallback = parseMentorReply(mentorFallback(parsed.data, context));
  const generated = await completeText({
    system: MENTOR_SYSTEM_PROMPT,
    user: `Context:\n${mentorUserContext({
      profileName: profile.displayName,
      answers: assessment?.answers ?? null,
      character: assessment?.characterProfile ?? null,
      recent: previous,
      currentExpedition: expedition?.title ?? null,
    })}\n\nThe climber says:\n${parsed.data}`,
    maxTokens: 700,
    temperature: 0.45,
  });

  const reply = formatMentorReply(coerceMentorReply(generated, fallback));
  const now = new Date().toISOString();
  await addMentorMessages(user.id, [
    { role: "user", content: parsed.data, createdAt: now },
    { role: "mentor", content: reply, createdAt: new Date().toISOString() },
  ]);
  revalidatePath("/mentor");
  return { success: true as const, reply };
}
