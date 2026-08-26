"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireUser } from "@/lib/data/session";
import { createPost, getProfile, isMember, joinBrotherhood, listBrotherhoods } from "@/lib/data/repository";

function revalidateBrotherhood(slug?: string | null) {
  revalidatePath("/brotherhoods");
  revalidatePath("/dashboard");
  if (slug) revalidatePath(`/brotherhoods/${slug}`);
}

export async function joinBrotherhoodAction(slug: string) {
  const user = await requireUser();
  const parsed = z.string().min(1).safeParse(slug);
  if (!parsed.success) return { error: "Brotherhood not found." };
  const brotherhood = await joinBrotherhood(user.id, parsed.data);
  if (!brotherhood) return { error: "Brotherhood not found." };
  revalidateBrotherhood(brotherhood.slug);
  return { success: true as const, slug: brotherhood.slug };
}

const postSchema = z.object({
  brotherhoodId: z.string().min(1),
  slug: z.string().min(1),
  kind: z.enum(["win", "failure", "challenge", "support"]),
  content: z
    .string()
    .trim()
    .min(12, "Say something real.")
    .max(800, "Keep it to one honest page."),
});

export async function createPostAction(input: {
  brotherhoodId: string;
  slug: string;
  kind: "win" | "failure" | "challenge" | "support";
  content: string;
}) {
  const user = await requireUser();
  const parsed = postSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Write more." };

  const camps = await listBrotherhoods();
  const brotherhood = camps.find((item) => item.id === parsed.data.brotherhoodId);
  if (!brotherhood || brotherhood.slug !== parsed.data.slug) {
    return { error: "Brotherhood not found." };
  }

  const member = await isMember(user.id, parsed.data.brotherhoodId);
  if (!member) return { error: "Join this brotherhood before you speak." };

  const profile = await getProfile(user.id);
  await createPost({
    userId: user.id,
    authorName: profile?.displayName || "Companion",
    brotherhoodId: parsed.data.brotherhoodId,
    kind: parsed.data.kind,
    content: parsed.data.content,
  });
  revalidateBrotherhood(brotherhood.slug);
  return { success: true as const };
}
