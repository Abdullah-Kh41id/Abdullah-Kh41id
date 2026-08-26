"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/data/session";
import { completeQuest, getCommandBoard, startExpedition } from "@/lib/data/repository";
import type { Quest } from "@/lib/domain/types";

export type CompleteQuestSuccess = {
  success: true;
  alreadyComplete: boolean;
  momentum: number;
  gained: number;
  todayMission: Quest;
  quest: Quest;
};

export type CompleteQuestActionResult = { error: string } | CompleteQuestSuccess;

function revalidateCommand(expeditionId?: string | null) {
  revalidatePath("/dashboard");
  revalidatePath("/expeditions", "layout");
  revalidatePath("/profile");
  revalidatePath("/", "layout");
  if (expeditionId) revalidatePath(`/expeditions/${expeditionId}`);
}

export async function completeQuestAction(
  questId: string,
  proof: string
): Promise<CompleteQuestActionResult> {
  const user = await requireUser();
  const parsed = z.string().min(8, "Write what you actually did — a few honest sentences.").safeParse(proof);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Proof is required." };
  }
  const result = await completeQuest(user.id, questId, parsed.data);
  if ("error" in result) return { error: result.error ?? "Quest not found." };

  const board = await getCommandBoard(user.id, result.profile.currentExpeditionId);
  revalidateCommand(result.quest.expeditionId);
  return {
    success: true,
    alreadyComplete: result.alreadyComplete,
    momentum: result.profile.momentum,
    gained: result.alreadyComplete ? 0 : result.event.amount,
    todayMission: board.todayMission,
    quest: result.quest,
  };
}

export async function beginExpeditionAction(slug: string) {
  const user = await requireUser();
  const expedition = await startExpedition({ userId: user.id, slug });
  if (!expedition) return { error: "Unknown expedition." };
  revalidateCommand(expedition.id);
  return { success: true as const, id: expedition.id };
}
