"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/data/session";
import { createPost, getProfile, isMember, joinBrotherhood } from "@/lib/data/repository";

export async function joinBrotherhoodAction(slug: string) {
  const user = await requireUser();
  const brotherhood = await joinBrotherhood(user.id, slug);
  if (!brotherhood) return { error: "Brotherhood not found." };
  revalidatePath("/brotherhoods");
  return { success: true as const };
}

export async function createPostAction(input: {
  brotherhoodId: string;
  kind: "win" | "failure" | "challenge" | "support";
  content: string;
}) {
  const user = await requireUser();
  const content = z.string().min(12, "Say something real.").safeParse(input.content);
  if (!content.success) return { error: content.error.issues[0]?.message ?? "Write more." };
  const member = await isMember(user.id, input.brotherhoodId);
  if (!member) return { error: "Join this brotherhood before you speak." };
  const profile = await getProfile(user.id);
  await createPost({
    userId: user.id,
    authorName: profile?.displayName || "Companion",
    brotherhoodId: input.brotherhoodId,
    kind: input.kind,
    content: content.data,
  });
  revalidatePath("/brotherhoods");
  return { success: true as const };
}
