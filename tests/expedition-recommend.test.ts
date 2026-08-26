import { describe, expect, it } from "vitest";
import {
  EXPEDITION_TEMPLATES,
  getExpeditionTemplate,
  recommendExpeditionSlug,
} from "@/lib/domain/expeditions";
import { MOMENTUM_BY_KIND } from "@/lib/domain/momentum";
import type { Pillar } from "@/lib/domain/types";

describe("recommendExpeditionSlug", () => {
  it("prefers the matching body expedition when the climber wants to get fit", () => {
    expect(recommendExpeditionSlug("body", "I want to get fit this year", "")).toBe(
      "become-fit"
    );
  });

  it("boosts launch-first-business when the text is about a business", () => {
    expect(
      recommendExpeditionSlug("mind", "I keep delaying my first business", "talking to customers")
    ).toBe("launch-first-business");
  });

  it("matches communication, discipline, leadership, reading, and sales language", () => {
    expect(recommendExpeditionSlug("mind", "I need to speak clearly at work", "")).toBe(
      "improve-communication"
    );
    expect(recommendExpeditionSlug("spirit", "I lack discipline in the mornings", "")).toBe(
      "become-disciplined"
    );
    expect(recommendExpeditionSlug("spirit", "I want to lead a small team well", "")).toBe(
      "develop-leadership"
    );
    expect(recommendExpeditionSlug("mind", "I intend to read twenty-five books", "")).toBe(
      "read-25-books"
    );
    expect(recommendExpeditionSlug("mind", "I need to learn sales for the offer", "")).toBe(
      "learn-sales"
    );
  });

  it("routes faith, confidence, and money language to the matching expeditions", () => {
    expect(recommendExpeditionSlug("spirit", "I want to pray and recover my faith", "")).toBe(
      "improve-faith"
    );
    expect(recommendExpeditionSlug("spirit", "I am afraid and need confidence", "")).toBe(
      "build-confidence"
    );
    expect(recommendExpeditionSlug("mind", "I must face the money and get financially clear", "")).toBe(
      "become-financially-strong"
    );
    expect(recommendExpeditionSlug("spirit", "I want to walk with God again", "")).toBe(
      "improve-faith"
    );
  });

  it("falls back to the first spirit expedition when nothing in the text matches", () => {
    expect(recommendExpeditionSlug("spirit", "xyz", "zzz")).toBe("become-disciplined");
  });

  it("uses the neglected pillar as a tie-breaker when the words are generic", () => {
    expect(recommendExpeditionSlug("body", "I want a better life", "starting")).toBe("become-fit");
    const mind = recommendExpeditionSlug("mind", "I want a better life", "starting");
    expect(mind).not.toBe("become-fit");
    expect(EXPEDITION_TEMPLATES.find((item) => item.slug === mind)?.pillar).toBe("mind");
  });
});

describe("expedition templates", () => {
  it("exposes every recommended slug as a real template", () => {
    const pillars: Pillar[] = ["mind", "body", "spirit"];
    const cases: [Pillar, string, string][] = [
      ["body", "fit", ""],
      ["mind", "business", ""],
      ["mind", "communicat", ""],
      ["spirit", "disciplin", ""],
      ["spirit", "lead", ""],
      ["mind", "read", ""],
      ["spirit", "faith", ""],
      ["spirit", "confidence", ""],
      ["mind", "sales", ""],
      ["mind", "financ", ""],
    ];
    for (const [pillar, ambitions, avoided] of cases) {
      const slug = recommendExpeditionSlug(pillar, ambitions, avoided);
      expect(getExpeditionTemplate(slug)?.slug).toBe(slug);
      expect(pillars.includes(getExpeditionTemplate(slug)!.pillar)).toBe(true);
    }
  });

  it("stamps each quest with the momentum weight for its kind", () => {
    for (const template of EXPEDITION_TEMPLATES) {
      expect(template.quests.length).toBeGreaterThan(0);
      for (const quest of template.quests) {
        expect(quest.momentumValue).toBe(MOMENTUM_BY_KIND[quest.kind]);
      }
    }
  });

  it("returns null for an unknown template slug", () => {
    expect(getExpeditionTemplate("not-an-expedition")).toBeNull();
  });
});
