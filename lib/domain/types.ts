export type Pillar = "mind" | "body" | "spirit";

export type QuestKind =
  | "learning"
  | "reflection"
  | "action"
  | "leadership"
  | "building"
  | "service"
  | "accountability";

export type QuestStatus = "pending" | "completed" | "skipped";
export type ExpeditionStatus = "active" | "completed" | "paused";
export type PostKind = "win" | "failure" | "challenge" | "support";
export type AgeRange = "18-24" | "25-34" | "35-44" | "45-54" | "55+";

export interface OnboardingAnswers {
  displayName: string;
  whoToday: string;
  whoBecome: string;
  ambitions: string;
  fears: string;
  helpingHabits: string;
  hurtingHabits: string;
  avoidedChallenge: string;
  responsibilities: string;
  growthPillar: Pillar;
  profession: string;
  ageRange: AgeRange;
  location: string;
  faith: string;
  expeditionSlug: string;
}

export interface CharacterProfile {
  title: string;
  summary: string;
  strengths: string[];
  weaknesses: string[];
  priorities: string[];
  growthMap: {
    mind: string;
    body: string;
    spirit: string;
  };
  recommendedBrotherhoodSlug: string;
  mindScore: number;
  bodyScore: number;
  spiritScore: number;
}

export interface Profile {
  id: string;
  email: string;
  passwordHash: string | null;
  displayName: string;
  ageRange: AgeRange | null;
  location: string | null;
  profession: string | null;
  faith: string | null;
  onboardingCompletedAt: string | null;
  currentExpeditionId: string | null;
  characterTitle: string | null;
  characterSummary: string | null;
  strengths: string[];
  weaknesses: string[];
  priorities: string[];
  growthMap: CharacterProfile["growthMap"] | null;
  recommendedBrotherhoodSlug: string | null;
  momentum: number;
  mindScore: number;
  bodyScore: number;
  spiritScore: number;
  streakDays: number;
  lastActiveDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Assessment {
  id: string;
  userId: string;
  answers: OnboardingAnswers;
  characterProfile: CharacterProfile;
  createdAt: string;
}

export interface Expedition {
  id: string;
  userId: string;
  templateSlug: string;
  title: string;
  description: string;
  pillar: Pillar;
  status: ExpeditionStatus;
  why: string;
  startedAt: string;
  completedAt: string | null;
}

export interface Quest {
  id: string;
  userId: string;
  expeditionId: string | null;
  title: string;
  description: string;
  kind: QuestKind;
  pillar: Pillar;
  momentumValue: number;
  status: QuestStatus;
  dueDate: string | null;
  completedAt: string | null;
  proof: string | null;
  isChallengeOfDay: boolean;
  sortOrder: number;
}

export interface MomentumEvent {
  id: string;
  userId: string;
  questId: string | null;
  amount: number;
  reason: string;
  pillar: Pillar | null;
  createdAt: string;
}

export interface Brotherhood {
  id: string;
  slug: string;
  name: string;
  description: string;
  focus: string;
  professionTag: string | null;
}

export interface BrotherhoodMember {
  brotherhoodId: string;
  userId: string;
  joinedAt: string;
}

export interface BrotherhoodPost {
  id: string;
  brotherhoodId: string;
  userId: string;
  authorName: string;
  kind: PostKind;
  content: string;
  createdAt: string;
}

export interface MentorMessage {
  id: string;
  userId: string;
  role: "user" | "mentor";
  content: string;
  createdAt: string;
}

export interface CouncilPerspective {
  figure: string;
  counsel: string;
}

export interface CouncilResponse {
  perspectives: CouncilPerspective[];
  sharedPrinciples: string[];
  nextAction: string;
  reflection: string;
}

export interface CouncilSession {
  id: string;
  userId: string;
  challenge: string;
  response: CouncilResponse;
  createdAt: string;
}

export interface ExpeditionTemplate {
  slug: string;
  title: string;
  description: string;
  pillar: Pillar;
  whyItMatters: string;
  quests: Omit<
    Quest,
    | "id"
    | "userId"
    | "expeditionId"
    | "status"
    | "completedAt"
    | "proof"
    | "isChallengeOfDay"
    | "dueDate"
  >[];
}

export interface Figure {
  slug: string;
  name: string;
  era: string;
  epithet: string;
  pillars: Pillar[];
  biography: string;
  principles: { title: string; body: string }[];
  lessons: string[];
  mistakes: string[];
  challenges: string[];
  framework: { title: string; steps: string[] };
  extractPrompt: string;
}
