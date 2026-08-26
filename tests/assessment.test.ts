import { describe, expect, it } from "vitest";
import { buildCharacterProfile } from "@/lib/domain/assessment";
import type { OnboardingAnswers } from "@/lib/domain/types";

function answers(overrides: Partial<OnboardingAnswers> = {}): OnboardingAnswers {
  return {
    displayName: "Jo",
    whoToday: "I am someone who delays the work that matters most.",
    whoBecome: "x",
    ambitions: "Build a serious life that is useful to other people.",
    fears: "I am afraid that I will waste the years I have left.",
    helpingHabits: "I keep a notebook.",
    hurtingHabits: "I stay up late.",
    avoidedChallenge: "The conversation with my brother about the business.",
    responsibilities: "My family and the people who rely on me at work.",
    growthPillar: "mind",
    profession: "Educator",
    ageRange: "25-34",
    location: "London",
    faith: "Unspecified",
    expeditionSlug: "become-disciplined",
    ...overrides,
  };
}

describe("buildCharacterProfile", () => {
  it("falls back to Climber when the display name is blank", () => {
    const profile = buildCharacterProfile(answers({ displayName: "   " }));
    expect(profile.summary.startsWith("Climber ")).toBe(true);
  });

  it("picks the neglected-pillar title from name and becoming-text length", () => {
    // "Jo" (2) + "x" (1) → index 0
    expect(buildCharacterProfile(answers({ growthPillar: "mind" })).title).toBe(
      "The Unfinished Scholar"
    );
    expect(buildCharacterProfile(answers({ growthPillar: "body" })).title).toBe(
      "The Body Being Reclaimed"
    );
    expect(buildCharacterProfile(answers({ growthPillar: "spirit" })).title).toBe(
      "The Steward in Formation"
    );

    // "Joey" (4) + "" (0) → index 1
    expect(
      buildCharacterProfile(
        answers({ displayName: "Joey", whoBecome: "", growthPillar: "mind" })
      ).title
    ).toBe("The Clear Mind in Training");

    // "James" (5) + "" (0) → index 2
    expect(
      buildCharacterProfile(
        answers({ displayName: "James", whoBecome: "", growthPillar: "spirit" })
      ).title
    ).toBe("The Person Who Will Not Drift");
  });

  it("drops the neglected pillar to the low base score", () => {
    const mind = buildCharacterProfile(answers({ growthPillar: "mind" }));
    const body = buildCharacterProfile(answers({ growthPillar: "body" }));
    const spirit = buildCharacterProfile(answers({ growthPillar: "spirit" }));

    expect(mind.mindScore).toBeLessThan(mind.bodyScore);
    expect(mind.mindScore).toBeLessThan(mind.spiritScore);
    expect(body.bodyScore).toBeLessThan(body.mindScore);
    expect(spirit.spiritScore).toBeLessThan(spirit.mindScore);
  });

  it("raises pillar scores from helping habits and lowers them from hurting ones", () => {
    const baseline = buildCharacterProfile(
      answers({
        growthPillar: "body",
        helpingHabits: "none here",
        hurtingHabits: "none here",
      })
    );
    const boosted = buildCharacterProfile(
      answers({
        growthPillar: "body",
        helpingHabits: "I read, I train, I pray with my family.",
        hurtingHabits: "none here",
      })
    );
    const strained = buildCharacterProfile(
      answers({
        growthPillar: "body",
        helpingHabits: "I read, I train, I pray with my family.",
        hurtingHabits: "I scroll and delay and binge late.",
      })
    );

    expect(boosted.mindScore).toBe(baseline.mindScore + 8);
    expect(boosted.bodyScore).toBe(baseline.bodyScore + 8);
    expect(boosted.spiritScore).toBe(baseline.spiritScore + 8);
    expect(strained.mindScore).toBe(boosted.mindScore - 3);
    expect(strained.spiritScore).toBe(boosted.spiritScore - 4);
    expect(strained.bodyScore).toBe(boosted.bodyScore);
  });

  it("keeps every pillar score inside the 18–72 clamp", () => {
    const profile = buildCharacterProfile(
      answers({
        helpingHabits: "I read and write and study and train and run and pray and serve family.",
        hurtingHabits: "I scroll and delay and drink and avoid and binge.",
      })
    );
    for (const score of [profile.mindScore, profile.bodyScore, profile.spiritScore]) {
      expect(score).toBeGreaterThanOrEqual(18);
      expect(score).toBeLessThanOrEqual(72);
    }
  });

  it("extracts concrete strengths and weaknesses from longer habit lists", () => {
    const profile = buildCharacterProfile(
      answers({
        helpingHabits:
          "Morning pages every day, heavy lifting three times, honest talks with a friend",
        hurtingHabits:
          "Late night scrolling instead of sleep, delaying the difficult email, bingeing shows when anxious",
      })
    );
    expect(profile.strengths).toEqual([
      "Morning pages every day",
      "heavy lifting three times",
      "honest talks with a friend",
    ]);
    expect(profile.weaknesses).toEqual([
      "Late night scrolling instead of sleep",
      "delaying the difficult email",
      "bingeing shows when anxious",
    ]);
  });

  it("uses fallback strengths and weaknesses when the habit text is too short", () => {
    const profile = buildCharacterProfile(
      answers({ helpingHabits: "ok", hurtingHabits: "no" })
    );
    expect(profile.strengths[0]).toMatch(/already know what helps/i);
    expect(profile.weaknesses[0]).toMatch(/Comfort is still negotiating/i);
    expect(profile.strengths).toHaveLength(3);
    expect(profile.weaknesses).toHaveLength(3);
  });

  it("names the avoided challenge and responsibilities as priorities", () => {
    const profile = buildCharacterProfile(answers({ growthPillar: "body" }));
    expect(profile.priorities).toHaveLength(3);
    expect(profile.priorities[0]).toBe(
      "Face this: The conversation with my brother about the business."
    );
    expect(profile.priorities[1]).toMatch(/Grow body/);
    expect(profile.priorities[2]).toMatch(
      /My family and the people who rely on me at work/
    );
  });

  it("writes a neglected-pillar growth map and a summary that uses the answers", () => {
    const neglectedMind = buildCharacterProfile(
      answers({ displayName: "James", growthPillar: "mind" })
    );
    expect(neglectedMind.growthMap.mind).toMatch(/bottleneck/i);
    expect(neglectedMind.growthMap.body).toMatch(/Do not let the mind/);
    expect(neglectedMind.summary).toContain("James is not starting from zero");
    expect(neglectedMind.summary).toContain("The neglected pillar is mind");
    expect(neglectedMind.summary).toContain("delays the work that matters most");

    const neglectedBody = buildCharacterProfile(answers({ growthPillar: "body" }));
    expect(neglectedBody.growthMap.body).toMatch(/treated as optional/);
    expect(neglectedBody.growthMap.spirit).toMatch(/vertical axis/);
  });

  it("recommends a brotherhood from profession, then faith or pillar", () => {
    expect(buildCharacterProfile(answers({ profession: "Founder" })).recommendedBrotherhoodSlug).toBe(
      "founders"
    );
    expect(
      buildCharacterProfile(answers({ profession: "Developer", faith: "Christian" }))
        .recommendedBrotherhoodSlug
    ).toBe("developers");
    expect(
      buildCharacterProfile(
        answers({ profession: "Educator", growthPillar: "spirit", faith: "none" })
      ).recommendedBrotherhoodSlug
    ).toBe("seekers");
    expect(
      buildCharacterProfile(
        answers({ profession: "Operator", growthPillar: "mind", faith: "I pray daily" })
      ).recommendedBrotherhoodSlug
    ).toBe("seekers");
    expect(
      buildCharacterProfile(answers({ profession: "software engineer", growthPillar: "mind" }))
        .recommendedBrotherhoodSlug
    ).toBe("developers");
    expect(
      buildCharacterProfile(answers({ profession: "I write novels", growthPillar: "mind" }))
        .recommendedBrotherhoodSlug
    ).toBe("writers");
    expect(
      buildCharacterProfile(answers({ profession: "Teacher", growthPillar: "mind", faith: "none" }))
        .recommendedBrotherhoodSlug
    ).toBe("builders");
  });
});
