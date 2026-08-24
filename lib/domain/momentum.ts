import type { Pillar, QuestKind } from "@/lib/domain/types";

export const MOMENTUM_BY_KIND: Record<QuestKind, number> = {
  learning: 5,
  reflection: 8,
  action: 15,
  accountability: 18,
  leadership: 25,
  building: 40,
  service: 40,
};

export const KIND_LABEL: Record<QuestKind, string> = {
  learning: "Learning",
  reflection: "Reflection",
  action: "Action",
  accountability: "Accountability",
  leadership: "Leadership",
  building: "Building",
  service: "Service",
};

export const PILLAR_LABEL: Record<Pillar, string> = {
  mind: "Mind",
  body: "Body",
  spirit: "Spirit",
};

export const PILLAR_DESCRIPTION: Record<Pillar, string> = {
  mind: "Intellect, skill, focus, and the courage to think clearly.",
  body: "Strength, endurance, recovery, and the discipline of the flesh.",
  spirit: "Character, faith, responsibility, and the will to live with integrity.",
};

export function scoreDeltaForQuest(kind: QuestKind) {
  return Math.max(1, Math.round(MOMENTUM_BY_KIND[kind] * 0.35));
}
