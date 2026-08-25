"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/data/session";
import { completeQuest, startExpedition } from "@/lib/data/repository";

export async function completeQuestAction(questId: string, proof: string) {
  const user = await requireUser();
  const parsed = z.string().min(8, "Write what you actually did — a few honest sentences.").safeParse(proof);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Proof is required." };
  }
  const result = await completeQuest(user.id, questId, parsed.data);
  if ("error" in result && result.error) return { error: result.error };
  revalidatePath("/dashboard");
  revalidatePath("/expeditions");
  revalidatePath("/profile");
  revalidatePath("/", "layout");
  return {
    success: true as const,
    momentum: "event" in result ? result.event.amount : 0,
  };
}

export async function beginExpeditionAction(slug: string) {
  const user = await requireUser();
  const expedition = await startExpedition({ userId: user.id, slug });
  if (!expedition) return { error: "Unknown expedition." };
  revalidatePath("/", "layout");
  return { success: true as const, id: expedition.id };
}
