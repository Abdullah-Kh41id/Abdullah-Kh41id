import type { OnboardingAnswers, Pillar } from "@/lib/domain/types";

export const AGE_RANGES = ["18-24", "25-34", "35-44", "45-54", "55+"] as const;

export const PROFESSIONS = [
  "Founder",
  "Developer",
  "Sales professional",
  "Student",
  "Writer",
  "Builder / trades",
  "Martial artist",
  "Educator",
  "Operator",
  "Other",
] as const;

export interface OnboardingStep {
  id: string;
  kicker: string;
  title: string;
  prompt: string;
  field: keyof OnboardingAnswers;
  placeholder: string;
  type: "long" | "short" | "select" | "pillar";
  options?: readonly string[];
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "name",
    kicker: "Identity",
    title: "What should we call you on this climb?",
    prompt: "A first name is enough. This is not a profile for the world. It is a name for the work.",
    field: "displayName",
    placeholder: "Your name",
    type: "short",
  },
  {
    id: "today",
    kicker: "Who you are",
    title: "Who are you today?",
    prompt:
      "Describe yourself without the résumé. What is actually true right now — strengths, contradictions, and the life you are living.",
    field: "whoToday",
    placeholder: "I am someone who…",
    type: "long",
  },
  {
    id: "become",
    kicker: "Who you will be",
    title: "Who do you want to become?",
    prompt:
      "Not a job title. A character. Speak as if you are describing the person you refuse to die without becoming.",
    field: "whoBecome",
    placeholder: "I want to become the kind of person who…",
    type: "long",
  },
  {
    id: "ambitions",
    kicker: "Direction",
    title: "What are your ambitions?",
    prompt: "Name the work, the craft, the people, and the standard you are chasing.",
    field: "ambitions",
    placeholder: "In the next season of my life I intend to…",
    type: "long",
  },
  {
    id: "fears",
    kicker: "The shadow",
    title: "What fears hold you back?",
    prompt: "Be precise. Fear that stays unnamed quietly runs the expedition.",
    field: "fears",
    placeholder: "I am afraid that…",
    type: "long",
  },
  {
    id: "helping",
    kicker: "Allies",
    title: "What habits are helping you?",
    prompt: "The small disciplines already working in your favor. Protect these.",
    field: "helpingHabits",
    placeholder: "What already serves you…",
    type: "long",
  },
  {
    id: "hurting",
    kicker: "Weights",
    title: "What habits are hurting you?",
    prompt: "Name the patterns that keep you comfortable, distracted, or weak.",
    field: "hurtingHabits",
    placeholder: "What is quietly costing you…",
    type: "long",
  },
  {
    id: "avoiding",
    kicker: "The real work",
    title: "What challenge are you avoiding?",
    prompt: "The conversation, the training, the launch, the apology, the beginning. The thing you already know.",
    field: "avoidedChallenge",
    placeholder: "I have been putting off…",
    type: "long",
  },
  {
    id: "duty",
    kicker: "Burden",
    title: "What responsibilities do you carry?",
    prompt: "Family, craft, community, faith, people who depend on you. Growth that abandons duty is not growth.",
    field: "responsibilities",
    placeholder: "I am responsible for…",
    type: "long",
  },
  {
    id: "pillar",
    kicker: "The three pillars",
    title: "Where does the climb need to begin?",
    prompt: "You will train all three. Choose the pillar that is most neglected — not the one that already feels strong.",
    field: "growthPillar",
    placeholder: "",
    type: "pillar",
  },
  {
    id: "profession",
    kicker: "Brotherhood",
    title: "What is your craft?",
    prompt: "We match you with people who share the same kind of work and the same appetite for growth.",
    field: "profession",
    placeholder: "Your craft",
    type: "select",
    options: PROFESSIONS,
  },
  {
    id: "age",
    kicker: "Brotherhood",
    title: "Which season of life are you in?",
    prompt: "Age is not a score. It is context — so we can place you among peers who understand your stage.",
    field: "ageRange",
    placeholder: "",
    type: "select",
    options: AGE_RANGES,
  },
  {
    id: "location",
    kicker: "Brotherhood",
    title: "Where are you based?",
    prompt: "City and country is enough. Some of the best brotherhoods eventually meet on a trail.",
    field: "location",
    placeholder: "City, country",
    type: "short",
  },
  {
    id: "faith",
    kicker: "Spirit",
    title: "What is your relationship to faith?",
    prompt:
      "Optional, and taken seriously. Faith here is not branding. If it is part of your life, say so. If it is not, write 'none' or 'searching'.",
    field: "faith",
    placeholder: "Faith, none, or searching",
    type: "short",
  },
];

export const EMPTY_ANSWERS: OnboardingAnswers = {
  displayName: "",
  whoToday: "",
  whoBecome: "",
  ambitions: "",
  fears: "",
  helpingHabits: "",
  hurtingHabits: "",
  avoidedChallenge: "",
  responsibilities: "",
  growthPillar: "spirit",
  profession: "",
  ageRange: "25-34",
  location: "",
  faith: "",
  expeditionSlug: "",
};

export const PILLAR_CHOICES: { id: Pillar; title: string; body: string }[] = [
  {
    id: "mind",
    title: "Mind",
    body: "Learning, writing, strategy, focus. You need sharper thought and a harder standard for your attention.",
  },
  {
    id: "body",
    title: "Body",
    body: "Strength, endurance, recovery, food. Your body is lagging behind the person you intend to become.",
  },
  {
    id: "spirit",
    title: "Spirit",
    body: "Faith, integrity, service, self-control. Character is the bottleneck. Everything else is downstream.",
  },
];
