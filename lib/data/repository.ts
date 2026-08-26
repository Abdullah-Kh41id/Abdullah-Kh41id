import { cache } from "react";

import { isSupabaseConfigured } from "@/lib/config";
import { MOMENTUM_BY_KIND, scoreDeltaForQuest } from "@/lib/domain/momentum";
import { DAILY_CHALLENGES } from "@/lib/domain/challenges";
import { getExpeditionTemplate } from "@/lib/domain/expeditions";
import type {
  Assessment,
  Brotherhood,
  BrotherhoodPost,
  CharacterProfile,
  CouncilSession,
  Expedition,
  MentorMessage,
  MomentumEvent,
  OnboardingAnswers,
  Profile,
  Quest,
} from "@/lib/domain/types";
import { readOnly, withStore } from "@/lib/data/local-store";
import { clamp, hashDay, newId, todayISO, yesterdayISO } from "@/lib/utils";

const remoteStore = cache(async () => {
  if (!isSupabaseConfigured()) return null;
  const remote = await import("@/lib/data/supabase-repo");
  if (!(await remote.hasUserSession())) return null;
  return remote;
});

export async function getProfile(userId: string) {
  const remote = await remoteStore();
  if (remote) return remote.getProfile(userId);
  return readOnly((store) => store.profiles.find((item) => item.id === userId) ?? null);
}

export async function ensureProfile(user: { id: string; email: string; displayName?: string }) {
  const remote = await remoteStore();
  if (remote) return remote.ensureProfile(user);
  return withStore((store) => {
    const existing = store.profiles.find((item) => item.id === user.id);
    if (existing) return existing;
    const now = new Date().toISOString();
    const profile: Profile = {
      id: user.id,
      email: user.email,
      passwordHash: null,
      displayName: user.displayName || user.email.split("@")[0] || "Climber",
      ageRange: null,
      location: null,
      profession: null,
      faith: null,
      onboardingCompletedAt: null,
      currentExpeditionId: null,
      characterTitle: null,
      characterSummary: null,
      strengths: [],
      weaknesses: [],
      priorities: [],
      growthMap: null,
      recommendedBrotherhoodSlug: null,
      momentum: 0,
      mindScore: 40,
      bodyScore: 40,
      spiritScore: 40,
      streakDays: 0,
      lastActiveDate: null,
      createdAt: now,
      updatedAt: now,
    };
    store.profiles.push(profile);
    return profile;
  });
}

export async function updateProfile(userId: string, patch: Partial<Profile>) {
  const remote = await remoteStore();
  if (remote) return remote.updateProfile(userId, patch);
  return withStore((store) => {
    const profile = store.profiles.find((item) => item.id === userId);
    if (!profile) return null;
    Object.assign(profile, patch, { updatedAt: new Date().toISOString() });
    return profile;
  });
}

export async function getAssessment(userId: string) {
  const remote = await remoteStore();
  if (remote) return remote.getAssessment(userId);
  return readOnly((store) => {
    const list = store.assessments.filter((item) => item.userId === userId);
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
  });
}

export async function saveAssessment(input: {
  userId: string;
  answers: OnboardingAnswers;
  characterProfile: CharacterProfile;
}): Promise<Assessment> {
  const remote = await remoteStore();
  if (remote) return remote.saveAssessment(input);
  return withStore((store) => {
    const assessment: Assessment = {
      id: newId(),
      userId: input.userId,
      answers: input.answers,
      characterProfile: input.characterProfile,
      createdAt: new Date().toISOString(),
    };
    store.assessments.push(assessment);
    return assessment;
  });
}

export async function listExpeditions(userId: string) {
  const remote = await remoteStore();
  if (remote) return remote.listExpeditions(userId);
  return readOnly((store) =>
    store.expeditions
      .filter((item) => item.userId === userId)
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  );
}

export async function getExpedition(userId: string, expeditionId: string) {
  const remote = await remoteStore();
  if (remote) return remote.getExpedition(userId, expeditionId);
  return readOnly(
    (store) =>
      store.expeditions.find((item) => item.id === expeditionId && item.userId === userId) ?? null
  );
}

export async function startExpedition(input: {
  userId: string;
  slug: string;
  why?: string;
}): Promise<Expedition | null> {
  const remote = await remoteStore();
  if (remote) return remote.startExpedition(input);
  const template = getExpeditionTemplate(input.slug);
  if (!template) return null;

  return withStore((store) => {
    const now = new Date().toISOString();
    for (const existing of store.expeditions) {
      if (existing.userId === input.userId && existing.status === "active") {
        existing.status = "paused";
      }
    }
    const expedition: Expedition = {
      id: newId(),
      userId: input.userId,
      templateSlug: template.slug,
      title: template.title,
      description: template.description,
      pillar: template.pillar,
      status: "active",
      why: input.why ?? template.whyItMatters,
      startedAt: now,
      completedAt: null,
    };
    store.expeditions.push(expedition);
    template.quests.forEach((quest, index) => {
      const due = new Date();
      due.setUTCDate(due.getUTCDate() + index);
      store.quests.push({
        id: newId(),
        userId: input.userId,
        expeditionId: expedition.id,
        title: quest.title,
        description: quest.description,
        kind: quest.kind,
        pillar: quest.pillar,
        momentumValue: quest.momentumValue,
        status: "pending",
        dueDate: due.toISOString().slice(0, 10),
        completedAt: null,
        proof: null,
        isChallengeOfDay: false,
        sortOrder: quest.sortOrder,
      });
    });
    const profile = store.profiles.find((item) => item.id === input.userId);
    if (profile) {
      profile.currentExpeditionId = expedition.id;
      profile.updatedAt = now;
    }
    return expedition;
  });
}

export async function listQuests(userId: string, expeditionId?: string) {
  const remote = await remoteStore();
  if (remote) return remote.listQuests(userId, expeditionId);
  return readOnly((store) =>
    store.quests
      .filter((item) => item.userId === userId)
      .filter((item) => (expeditionId ? item.expeditionId === expeditionId : true))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title))
  );
}

export async function getQuest(userId: string, questId: string) {
  const remote = await remoteStore();
  if (remote) return remote.getQuest(userId, questId);
  return readOnly(
    (store) => store.quests.find((item) => item.id === questId && item.userId === userId) ?? null
  );
}

function applyStreak(profile: Profile) {
  const today = todayISO();
  if (profile.lastActiveDate === today) return;
  if (profile.lastActiveDate === yesterdayISO()) {
    profile.streakDays += 1;
  } else {
    profile.streakDays = 1;
  }
  profile.lastActiveDate = today;
}

export async function completeQuest(userId: string, questId: string, proof: string) {
  const remote = await remoteStore();
  if (remote) return remote.completeQuest(userId, questId, proof);
  return withStore((store) => {
    const quest = store.quests.find((item) => item.id === questId && item.userId === userId);
    const profile = store.profiles.find((item) => item.id === userId);
    if (!quest || !profile) return { error: "Quest not found." as const };
    if (quest.status === "completed") return { error: "This quest is already complete." as const };

    const now = new Date().toISOString();
    quest.status = "completed";
    quest.completedAt = now;
    quest.proof = proof.trim();
    profile.momentum += quest.momentumValue;
    if (quest.pillar === "mind") profile.mindScore = clamp(profile.mindScore + scoreDeltaForQuest(quest.kind), 0, 100);
    if (quest.pillar === "body") profile.bodyScore = clamp(profile.bodyScore + scoreDeltaForQuest(quest.kind), 0, 100);
    if (quest.pillar === "spirit") profile.spiritScore = clamp(profile.spiritScore + scoreDeltaForQuest(quest.kind), 0, 100);
    applyStreak(profile);
    profile.updatedAt = now;

    const event: MomentumEvent = {
      id: newId(),
      userId,
      questId: quest.id,
      amount: quest.momentumValue,
      reason: quest.title,
      pillar: quest.pillar,
      createdAt: now,
    };
    store.momentumEvents.push(event);

    if (quest.expeditionId) {
      const remaining = store.quests.filter(
        (item) => item.expeditionId === quest.expeditionId && item.status !== "completed"
      );
      if (remaining.length === 0) {
        const expedition = store.expeditions.find((item) => item.id === quest.expeditionId);
        if (expedition) {
          expedition.status = "completed";
          expedition.completedAt = now;
        }
      }
    }

    return { quest, profile, event };
  });
}

export async function ensureChallengeOfTheDay(userId: string): Promise<Quest> {
  const remote = await remoteStore();
  if (remote) return remote.ensureChallengeOfTheDay(userId);
  const today = todayISO();
  return withStore((store) => {
    const existing = store.quests.find(
      (item) => item.userId === userId && item.isChallengeOfDay && item.dueDate === today
    );
    if (existing) return existing;
    const challenge = DAILY_CHALLENGES[hashDay(`${userId}:${today}`, DAILY_CHALLENGES.length)];
    const quest: Quest = {
      id: newId(),
      userId,
      expeditionId: null,
      title: challenge.title,
      description: challenge.description,
      kind: challenge.kind,
      pillar: challenge.pillar,
      momentumValue: MOMENTUM_BY_KIND[challenge.kind],
      status: "pending",
      dueDate: today,
      completedAt: null,
      proof: null,
      isChallengeOfDay: true,
      sortOrder: 0,
    };
    store.quests.push(quest);
    return quest;
  });
}

export async function listMomentum(userId: string, limit = 14) {
  const remote = await remoteStore();
  if (remote) return remote.listMomentum(userId, limit);
  return readOnly((store) =>
    store.momentumEvents
      .filter((item) => item.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit)
  );
}

export async function listBrotherhoods(): Promise<Brotherhood[]> {
  const remote = await remoteStore();
  if (remote) return remote.listBrotherhoods();
  return readOnly((store) => store.brotherhoods);
}

export async function getBrotherhood(slug: string) {
  const remote = await remoteStore();
  if (remote) return remote.getBrotherhood(slug);
  return readOnly((store) => store.brotherhoods.find((item) => item.slug === slug) ?? null);
}

export async function getMemberships(userId: string) {
  const remote = await remoteStore();
  if (remote) return remote.getMemberships(userId);
  return readOnly((store) => {
    const ids = store.members.filter((item) => item.userId === userId).map((item) => item.brotherhoodId);
    return store.brotherhoods.filter((item) => ids.includes(item.id));
  });
}

export async function isMember(userId: string, brotherhoodId: string) {
  const remote = await remoteStore();
  if (remote) return remote.isMember(userId, brotherhoodId);
  return readOnly((store) =>
    store.members.some((item) => item.userId === userId && item.brotherhoodId === brotherhoodId)
  );
}

export async function joinBrotherhood(userId: string, slug: string) {
  const remote = await remoteStore();
  if (remote) return remote.joinBrotherhood(userId, slug);
  return withStore((store) => {
    const brotherhood = store.brotherhoods.find((item) => item.slug === slug);
    if (!brotherhood) return null;
    const exists = store.members.some(
      (item) => item.userId === userId && item.brotherhoodId === brotherhood.id
    );
    if (!exists) {
      store.members.push({
        brotherhoodId: brotherhood.id,
        userId,
        joinedAt: new Date().toISOString(),
      });
    }
    return brotherhood;
  });
}

export async function listPosts(brotherhoodId: string) {
  const remote = await remoteStore();
  if (remote) return remote.listPosts(brotherhoodId);
  return readOnly((store) =>
    store.posts
      .filter((item) => item.brotherhoodId === brotherhoodId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  );
}

export async function createPost(input: {
  userId: string;
  authorName: string;
  brotherhoodId: string;
  kind: BrotherhoodPost["kind"];
  content: string;
}) {
  const remote = await remoteStore();
  if (remote) return remote.createPost(input);
  return withStore((store) => {
    const post: BrotherhoodPost = {
      id: newId(),
      brotherhoodId: input.brotherhoodId,
      userId: input.userId,
      authorName: input.authorName,
      kind: input.kind,
      content: input.content.trim(),
      createdAt: new Date().toISOString(),
    };
    store.posts.push(post);
    return post;
  });
}

export async function listMentorMessages(userId: string) {
  const remote = await remoteStore();
  if (remote) return remote.listMentorMessages(userId);
  return readOnly((store) =>
    store.mentorMessages
      .filter((item) => item.userId === userId)
      .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
  );
}

export async function addMentorMessages(userId: string, messages: Omit<MentorMessage, "id" | "userId">[]) {
  const remote = await remoteStore();
  if (remote) return remote.addMentorMessages(userId, messages);
  return withStore((store) => {
    const created = messages.map((item) => ({
      ...item,
      id: newId(),
      userId,
    }));
    store.mentorMessages.push(...created);
    return created;
  });
}

export async function listCouncilSessions(userId: string) {
  const remote = await remoteStore();
  if (remote) return remote.listCouncilSessions(userId);
  return readOnly((store) =>
    store.councilSessions
      .filter((item) => item.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  );
}

export async function addCouncilSession(input: Omit<CouncilSession, "id">) {
  const remote = await remoteStore();
  if (remote) return remote.addCouncilSession(input);
  return withStore((store) => {
    const session: CouncilSession = { ...input, id: newId() };
    store.councilSessions.push(session);
    return session;
  });
}

export async function memberCount(brotherhoodId: string) {
  const remote = await remoteStore();
  if (remote) return remote.memberCount(brotherhoodId);
  return readOnly(
    (store) => store.members.filter((item) => item.brotherhoodId === brotherhoodId).length
  );
}

export async function applyCharacterToProfile(
  userId: string,
  answers: OnboardingAnswers,
  character: CharacterProfile
) {
  return updateProfile(userId, {
    displayName: answers.displayName,
    ageRange: answers.ageRange,
    location: answers.location,
    profession: answers.profession,
    faith: answers.faith,
    characterTitle: character.title,
    characterSummary: character.summary,
    strengths: character.strengths,
    weaknesses: character.weaknesses,
    priorities: character.priorities,
    growthMap: character.growthMap,
    recommendedBrotherhoodSlug: character.recommendedBrotherhoodSlug,
    mindScore: character.mindScore,
    bodyScore: character.bodyScore,
    spiritScore: character.spiritScore,
    onboardingCompletedAt: new Date().toISOString(),
  });
}
