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
import { createClient } from "@/lib/supabase/server";
import { clamp, hashDay, todayISO, yesterdayISO } from "@/lib/utils";
import type { Database, Json } from "@/types/database";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type AssessmentRow = Database["public"]["Tables"]["assessments"]["Row"];
type ExpeditionRow = Database["public"]["Tables"]["expeditions"]["Row"];
type QuestRow = Database["public"]["Tables"]["quests"]["Row"];
type MomentumRow = Database["public"]["Tables"]["momentum_events"]["Row"];
type BrotherhoodRow = Database["public"]["Tables"]["brotherhoods"]["Row"];
type PostRow = Database["public"]["Tables"]["brotherhood_posts"]["Row"];
type MentorRow = Database["public"]["Tables"]["mentor_messages"]["Row"];
type CouncilRow = Database["public"]["Tables"]["council_sessions"]["Row"];

function asJson(value: unknown): Json {
  return value as Json;
}

function throwIf(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

function isUniqueViolation(error: { code?: string; message: string } | null) {
  return error?.code === "23505";
}

function mapProfile(row: ProfileRow): Profile {
  return {
    id: row.id,
    email: row.email,
    passwordHash: null,
    displayName: row.display_name,
    ageRange: (row.age_range as Profile["ageRange"]) ?? null,
    location: row.location,
    profession: row.profession,
    faith: row.faith,
    onboardingCompletedAt: row.onboarding_completed_at,
    currentExpeditionId: row.current_expedition_id,
    characterTitle: row.character_title,
    characterSummary: row.character_summary,
    strengths: row.strengths ?? [],
    weaknesses: row.weaknesses ?? [],
    priorities: row.priorities ?? [],
    growthMap: (row.growth_map as Profile["growthMap"]) ?? null,
    recommendedBrotherhoodSlug: row.recommended_brotherhood_slug,
    momentum: row.momentum,
    mindScore: row.mind_score,
    bodyScore: row.body_score,
    spiritScore: row.spirit_score,
    streakDays: row.streak_days,
    lastActiveDate: row.last_active_date,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function mapAssessment(row: AssessmentRow): Assessment {
  return {
    id: row.id,
    userId: row.user_id,
    answers: row.answers as unknown as OnboardingAnswers,
    characterProfile: row.character_profile as unknown as CharacterProfile,
    createdAt: row.created_at,
  };
}

function mapExpedition(row: ExpeditionRow): Expedition {
  return {
    id: row.id,
    userId: row.user_id,
    templateSlug: row.template_slug,
    title: row.title,
    description: row.description,
    pillar: row.pillar as Expedition["pillar"],
    status: row.status as Expedition["status"],
    why: row.why,
    startedAt: row.started_at,
    completedAt: row.completed_at,
  };
}

function mapQuest(row: QuestRow): Quest {
  return {
    id: row.id,
    userId: row.user_id,
    expeditionId: row.expedition_id,
    title: row.title,
    description: row.description,
    kind: row.kind as Quest["kind"],
    pillar: row.pillar as Quest["pillar"],
    momentumValue: row.momentum_value,
    status: row.status as Quest["status"],
    dueDate: row.due_date,
    completedAt: row.completed_at,
    proof: row.proof,
    isChallengeOfDay: row.is_challenge_of_day,
    sortOrder: row.sort_order,
  };
}

function mapMomentum(row: MomentumRow): MomentumEvent {
  return {
    id: row.id,
    userId: row.user_id,
    questId: row.quest_id,
    amount: row.amount,
    reason: row.reason,
    pillar: (row.pillar as MomentumEvent["pillar"]) ?? null,
    createdAt: row.created_at,
  };
}

function mapBrotherhood(row: BrotherhoodRow): Brotherhood {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    description: row.description,
    focus: row.focus,
    professionTag: row.profession_tag,
  };
}

function mapPost(row: PostRow): BrotherhoodPost {
  return {
    id: row.id,
    brotherhoodId: row.brotherhood_id,
    userId: row.user_id,
    authorName: row.author_name,
    kind: row.kind as BrotherhoodPost["kind"],
    content: row.content,
    createdAt: row.created_at,
  };
}

function mapMentor(row: MentorRow): MentorMessage {
  return {
    id: row.id,
    userId: row.user_id,
    role: row.role as MentorMessage["role"],
    content: row.content,
    createdAt: row.created_at,
  };
}

function mapCouncil(row: CouncilRow): CouncilSession {
  return {
    id: row.id,
    userId: row.user_id,
    challenge: row.challenge,
    response: row.response as unknown as CouncilSession["response"],
    createdAt: row.created_at,
  };
}

function profilePatch(patch: Partial<Profile>): Database["public"]["Tables"]["profiles"]["Update"] {
  const row: Database["public"]["Tables"]["profiles"]["Update"] = {};
  if (patch.email !== undefined) row.email = patch.email;
  if (patch.displayName !== undefined) row.display_name = patch.displayName;
  if (patch.ageRange !== undefined) row.age_range = patch.ageRange;
  if (patch.location !== undefined) row.location = patch.location;
  if (patch.profession !== undefined) row.profession = patch.profession;
  if (patch.faith !== undefined) row.faith = patch.faith;
  if (patch.onboardingCompletedAt !== undefined) row.onboarding_completed_at = patch.onboardingCompletedAt;
  if (patch.currentExpeditionId !== undefined) row.current_expedition_id = patch.currentExpeditionId;
  if (patch.characterTitle !== undefined) row.character_title = patch.characterTitle;
  if (patch.characterSummary !== undefined) row.character_summary = patch.characterSummary;
  if (patch.strengths !== undefined) row.strengths = patch.strengths;
  if (patch.weaknesses !== undefined) row.weaknesses = patch.weaknesses;
  if (patch.priorities !== undefined) row.priorities = patch.priorities;
  if (patch.growthMap !== undefined) row.growth_map = patch.growthMap ? asJson(patch.growthMap) : null;
  if (patch.recommendedBrotherhoodSlug !== undefined) {
    row.recommended_brotherhood_slug = patch.recommendedBrotherhoodSlug;
  }
  if (patch.momentum !== undefined) row.momentum = patch.momentum;
  if (patch.mindScore !== undefined) row.mind_score = patch.mindScore;
  if (patch.bodyScore !== undefined) row.body_score = patch.bodyScore;
  if (patch.spiritScore !== undefined) row.spirit_score = patch.spiritScore;
  if (patch.streakDays !== undefined) row.streak_days = patch.streakDays;
  if (patch.lastActiveDate !== undefined) row.last_active_date = patch.lastActiveDate;
  return row;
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

export async function hasUserSession() {
  try {
    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    return Boolean(data.user);
  } catch {
    return false;
  }
}

export async function getProfile(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  throwIf(error);
  return data ? mapProfile(data) : null;
}

export async function ensureProfile(user: { id: string; email: string; displayName?: string }) {
  const existing = await getProfile(user.id);
  if (existing) return existing;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .insert({
      id: user.id,
      email: user.email,
      display_name: user.displayName || user.email.split("@")[0] || "Climber",
    })
    .select("*")
    .single();

  if (isUniqueViolation(error)) {
    const raced = await getProfile(user.id);
    if (raced) return raced;
  }
  throwIf(error);
  return mapProfile(data!);
}

export async function updateProfile(userId: string, patch: Partial<Profile>) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .update(profilePatch(patch))
    .eq("id", userId)
    .select("*")
    .maybeSingle();
  throwIf(error);
  return data ? mapProfile(data) : null;
}

export async function getAssessment(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assessments")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  throwIf(error);
  return data ? mapAssessment(data) : null;
}

export async function saveAssessment(input: {
  userId: string;
  answers: OnboardingAnswers;
  characterProfile: CharacterProfile;
}): Promise<Assessment> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("assessments")
    .insert({
      user_id: input.userId,
      answers: asJson(input.answers),
      character_profile: asJson(input.characterProfile),
    })
    .select("*")
    .single();
  throwIf(error);
  return mapAssessment(data!);
}

export async function listExpeditions(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expeditions")
    .select("*")
    .eq("user_id", userId)
    .order("started_at", { ascending: false });
  throwIf(error);
  return (data ?? []).map(mapExpedition);
}

export async function getExpedition(userId: string, expeditionId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("expeditions")
    .select("*")
    .eq("id", expeditionId)
    .eq("user_id", userId)
    .maybeSingle();
  throwIf(error);
  return data ? mapExpedition(data) : null;
}

export async function startExpedition(input: {
  userId: string;
  slug: string;
  why?: string;
}): Promise<Expedition | null> {
  const template = getExpeditionTemplate(input.slug);
  if (!template) return null;

  const supabase = await createClient();
  const { error: pauseError } = await supabase
    .from("expeditions")
    .update({ status: "paused" })
    .eq("user_id", input.userId)
    .eq("status", "active");
  throwIf(pauseError);

  const { data, error } = await supabase
    .from("expeditions")
    .insert({
      user_id: input.userId,
      template_slug: template.slug,
      title: template.title,
      description: template.description,
      pillar: template.pillar,
      status: "active",
      why: input.why ?? template.whyItMatters,
    })
    .select("*")
    .single();

  if (isUniqueViolation(error)) {
    const { error: retryPause } = await supabase
      .from("expeditions")
      .update({ status: "paused" })
      .eq("user_id", input.userId)
      .eq("status", "active");
    throwIf(retryPause);
    const retried = await supabase
      .from("expeditions")
      .insert({
        user_id: input.userId,
        template_slug: template.slug,
        title: template.title,
        description: template.description,
        pillar: template.pillar,
        status: "active",
        why: input.why ?? template.whyItMatters,
      })
      .select("*")
      .single();
    throwIf(retried.error);
    return finishStart(input.userId, mapExpedition(retried.data!), template);
  }

  throwIf(error);
  return finishStart(input.userId, mapExpedition(data!), template);
}

async function finishStart(
  userId: string,
  expedition: Expedition,
  template: NonNullable<ReturnType<typeof getExpeditionTemplate>>
) {
  const supabase = await createClient();
  const quests = template.quests.map((quest, index) => {
    const due = new Date();
    due.setUTCDate(due.getUTCDate() + index);
    return {
      user_id: userId,
      expedition_id: expedition.id,
      title: quest.title,
      description: quest.description,
      kind: quest.kind,
      pillar: quest.pillar,
      momentum_value: quest.momentumValue,
      status: "pending" as const,
      due_date: due.toISOString().slice(0, 10),
      is_challenge_of_day: false,
      sort_order: quest.sortOrder,
    };
  });
  if (quests.length) {
    const { error } = await supabase.from("quests").insert(quests);
    throwIf(error);
  }
  const { error } = await supabase
    .from("profiles")
    .update({ current_expedition_id: expedition.id })
    .eq("id", userId);
  throwIf(error);
  return expedition;
}

export async function listQuests(userId: string, expeditionId?: string) {
  const supabase = await createClient();
  let query = supabase.from("quests").select("*").eq("user_id", userId);
  if (expeditionId) query = query.eq("expedition_id", expeditionId);
  const { data, error } = await query.order("sort_order", { ascending: true }).order("title", { ascending: true });
  throwIf(error);
  return (data ?? []).map(mapQuest);
}

export async function getQuest(userId: string, questId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("quests")
    .select("*")
    .eq("id", questId)
    .eq("user_id", userId)
    .maybeSingle();
  throwIf(error);
  return data ? mapQuest(data) : null;
}

export async function completeQuest(userId: string, questId: string, proof: string) {
  try {
    return await completeQuestRemote(userId, questId, proof);
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not complete that quest." };
  }
}

async function completeQuestRemote(userId: string, questId: string, proof: string) {
  const quest = await getQuest(userId, questId);
  const profile = await getProfile(userId);
  if (!quest || !profile) return { error: "Quest not found." as const };
  if (quest.status === "completed") return { error: "This quest is already complete." as const };

  const now = new Date().toISOString();
  quest.status = "completed";
  quest.completedAt = now;
  quest.proof = proof.trim();
  profile.momentum += quest.momentumValue;
  if (quest.pillar === "mind") profile.mindScore = clamp(profile.mindScore + scoreDeltaForQuest(quest.kind), 0, 100);
  if (quest.pillar === "body") profile.bodyScore = clamp(profile.bodyScore + scoreDeltaForQuest(quest.kind), 0, 100);
  if (quest.pillar === "spirit") {
    profile.spiritScore = clamp(profile.spiritScore + scoreDeltaForQuest(quest.kind), 0, 100);
  }
  applyStreak(profile);
  profile.updatedAt = now;

  const supabase = await createClient();
  const { data: questRow, error: questError } = await supabase
    .from("quests")
    .update({
      status: "completed",
      completed_at: now,
      proof: quest.proof,
    })
    .eq("id", quest.id)
    .eq("user_id", userId)
    .eq("status", "pending")
    .select("*")
    .maybeSingle();
  throwIf(questError);
  if (!questRow) return { error: "This quest is already complete." as const };

  const { data: profileRow, error: profileError } = await supabase
    .from("profiles")
    .update({
      momentum: profile.momentum,
      mind_score: profile.mindScore,
      body_score: profile.bodyScore,
      spirit_score: profile.spiritScore,
      streak_days: profile.streakDays,
      last_active_date: profile.lastActiveDate,
    })
    .eq("id", userId)
    .select("*")
    .single();
  throwIf(profileError);

  const { data: eventRow, error: eventError } = await supabase
    .from("momentum_events")
    .insert({
      user_id: userId,
      quest_id: quest.id,
      amount: quest.momentumValue,
      reason: quest.title,
      pillar: quest.pillar,
    })
    .select("*")
    .single();
  throwIf(eventError);

  if (quest.expeditionId) {
    const { count, error: remainingError } = await supabase
      .from("quests")
      .select("*", { count: "exact", head: true })
      .eq("expedition_id", quest.expeditionId)
      .neq("status", "completed");
    throwIf(remainingError);
    if ((count ?? 0) === 0) {
      const { error: expeditionError } = await supabase
        .from("expeditions")
        .update({ status: "completed", completed_at: now })
        .eq("id", quest.expeditionId)
        .eq("user_id", userId);
      throwIf(expeditionError);
    }
  }

  return {
    quest: mapQuest(questRow),
    profile: mapProfile(profileRow!),
    event: mapMomentum(eventRow!),
  };
}

export async function ensureChallengeOfTheDay(userId: string): Promise<Quest> {
  const today = todayISO();
  const supabase = await createClient();
  const { data: existing, error } = await supabase
    .from("quests")
    .select("*")
    .eq("user_id", userId)
    .eq("is_challenge_of_day", true)
    .eq("due_date", today)
    .maybeSingle();
  throwIf(error);
  if (existing) return mapQuest(existing);

  const challenge = DAILY_CHALLENGES[hashDay(`${userId}:${today}`, DAILY_CHALLENGES.length)];
  const { data, error: insertError } = await supabase
    .from("quests")
    .insert({
      user_id: userId,
      expedition_id: null,
      title: challenge.title,
      description: challenge.description,
      kind: challenge.kind,
      pillar: challenge.pillar,
      momentum_value: MOMENTUM_BY_KIND[challenge.kind],
      status: "pending",
      due_date: today,
      is_challenge_of_day: true,
      sort_order: 0,
    })
    .select("*")
    .single();

  if (isUniqueViolation(insertError)) {
    const { data: raced, error: racedError } = await supabase
      .from("quests")
      .select("*")
      .eq("user_id", userId)
      .eq("is_challenge_of_day", true)
      .eq("due_date", today)
      .single();
    throwIf(racedError);
    return mapQuest(raced!);
  }

  throwIf(insertError);
  return mapQuest(data!);
}

export async function listMomentum(userId: string, limit = 14) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("momentum_events")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  throwIf(error);
  return (data ?? []).map(mapMomentum);
}

export async function listBrotherhoods(): Promise<Brotherhood[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brotherhoods").select("*").order("name", { ascending: true });
  throwIf(error);
  return (data ?? []).map(mapBrotherhood);
}

export async function getBrotherhood(slug: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.from("brotherhoods").select("*").eq("slug", slug).maybeSingle();
  throwIf(error);
  return data ? mapBrotherhood(data) : null;
}

export async function getMemberships(userId: string) {
  const supabase = await createClient();
  const { data: members, error } = await supabase
    .from("brotherhood_members")
    .select("brotherhood_id")
    .eq("user_id", userId);
  throwIf(error);
  const ids = (members ?? []).map((item) => item.brotherhood_id);
  if (!ids.length) return [];
  const { data, error: brotherhoodError } = await supabase.from("brotherhoods").select("*").in("id", ids);
  throwIf(brotherhoodError);
  return (data ?? []).map(mapBrotherhood);
}

export async function isMember(userId: string, brotherhoodId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("brotherhood_members")
    .select("user_id")
    .eq("user_id", userId)
    .eq("brotherhood_id", brotherhoodId)
    .maybeSingle();
  throwIf(error);
  return Boolean(data);
}

export async function joinBrotherhood(userId: string, slug: string) {
  const brotherhood = await getBrotherhood(slug);
  if (!brotherhood) return null;
  if (await isMember(userId, brotherhood.id)) return brotherhood;

  const supabase = await createClient();
  const { error } = await supabase.from("brotherhood_members").insert({
    brotherhood_id: brotherhood.id,
    user_id: userId,
  });
  if (isUniqueViolation(error)) return brotherhood;
  throwIf(error);
  return brotherhood;
}

export async function listPosts(brotherhoodId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("brotherhood_posts")
    .select("*")
    .eq("brotherhood_id", brotherhoodId)
    .order("created_at", { ascending: false });
  throwIf(error);
  return (data ?? []).map(mapPost);
}

export async function createPost(input: {
  userId: string;
  authorName: string;
  brotherhoodId: string;
  kind: BrotherhoodPost["kind"];
  content: string;
}) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("brotherhood_posts")
    .insert({
      brotherhood_id: input.brotherhoodId,
      user_id: input.userId,
      author_name: input.authorName,
      kind: input.kind,
      content: input.content.trim(),
    })
    .select("*")
    .single();
  throwIf(error);
  return mapPost(data!);
}

export async function listMentorMessages(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("mentor_messages")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: true });
  throwIf(error);
  return (data ?? []).map(mapMentor);
}

export async function addMentorMessages(userId: string, messages: Omit<MentorMessage, "id" | "userId">[]) {
  if (!messages.length) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("mentor_messages")
    .insert(
      messages.map((item) => ({
        user_id: userId,
        role: item.role,
        content: item.content,
        created_at: item.createdAt,
      }))
    )
    .select("*");
  throwIf(error);
  return (data ?? [])
    .map(mapMentor)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function listCouncilSessions(userId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("council_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  throwIf(error);
  return (data ?? []).map(mapCouncil);
}

export async function addCouncilSession(input: Omit<CouncilSession, "id">) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("council_sessions")
    .insert({
      user_id: input.userId,
      challenge: input.challenge,
      response: asJson(input.response),
      created_at: input.createdAt,
    })
    .select("*")
    .single();
  throwIf(error);
  return mapCouncil(data!);
}

export async function memberCount(brotherhoodId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("brotherhood_member_count", {
    p_brotherhood_id: brotherhoodId,
  });
  throwIf(error);
  return data ?? 0;
}
