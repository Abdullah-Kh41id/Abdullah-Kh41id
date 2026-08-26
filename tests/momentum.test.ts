import { describe, expect, it } from "vitest";
import {
  KIND_LABEL,
  MOMENTUM_BY_KIND,
  scoreDeltaForQuest,
} from "@/lib/domain/momentum";
import type { QuestKind } from "@/lib/domain/types";

const KINDS: QuestKind[] = [
  "learning",
  "reflection",
  "action",
  "accountability",
  "leadership",
  "building",
  "service",
];

describe("MOMENTUM_BY_KIND", () => {
  it("assigns a positive weight to every quest kind", () => {
    expect(Object.keys(MOMENTUM_BY_KIND).sort()).toEqual([...KINDS].sort());
    for (const kind of KINDS) {
      expect(MOMENTUM_BY_KIND[kind]).toBeGreaterThan(0);
      expect(Number.isInteger(MOMENTUM_BY_KIND[kind])).toBe(true);
    }
  });

  it("uses the published weight table", () => {
    expect(MOMENTUM_BY_KIND).toEqual({
      learning: 5,
      reflection: 8,
      action: 15,
      accountability: 18,
      leadership: 25,
      building: 40,
      service: 40,
    });
  });

  it("ranks building and service above daily actions, and learning lowest", () => {
    expect(MOMENTUM_BY_KIND.building).toBe(MOMENTUM_BY_KIND.service);
    expect(MOMENTUM_BY_KIND.building).toBeGreaterThan(MOMENTUM_BY_KIND.leadership);
    expect(MOMENTUM_BY_KIND.leadership).toBeGreaterThan(MOMENTUM_BY_KIND.accountability);
    expect(MOMENTUM_BY_KIND.accountability).toBeGreaterThan(MOMENTUM_BY_KIND.action);
    expect(MOMENTUM_BY_KIND.action).toBeGreaterThan(MOMENTUM_BY_KIND.reflection);
    expect(MOMENTUM_BY_KIND.reflection).toBeGreaterThan(MOMENTUM_BY_KIND.learning);
    expect(MOMENTUM_BY_KIND.learning).toBe(Math.min(...Object.values(MOMENTUM_BY_KIND)));
  });

  it("keeps a display label for every kind", () => {
    for (const kind of KINDS) {
      expect(KIND_LABEL[kind].length).toBeGreaterThan(0);
    }
  });
});

describe("scoreDeltaForQuest", () => {
  it("is 35% of the kind weight, rounded, with a floor of 1", () => {
    for (const kind of KINDS) {
      expect(scoreDeltaForQuest(kind)).toBe(
        Math.max(1, Math.round(MOMENTUM_BY_KIND[kind] * 0.35))
      );
    }
  });

  it("returns the expected pillar deltas", () => {
    expect(scoreDeltaForQuest("learning")).toBe(2);
    expect(scoreDeltaForQuest("reflection")).toBe(3);
    expect(scoreDeltaForQuest("action")).toBe(5);
    expect(scoreDeltaForQuest("accountability")).toBe(6);
    expect(scoreDeltaForQuest("leadership")).toBe(9);
    expect(scoreDeltaForQuest("building")).toBe(14);
    expect(scoreDeltaForQuest("service")).toBe(14);
  });
});
