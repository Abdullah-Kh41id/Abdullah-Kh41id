import type { Brotherhood } from "@/lib/domain/types";

export const BROTHERHOODS: Omit<Brotherhood, "id">[] = [
  {
    slug: "founders",
    name: "Founders",
    description:
      "People building companies and offers in public. Less theory, more customers, more responsibility.",
    focus: "Shipping, selling, and carrying the weight of a promise.",
    professionTag: "Founder",
  },
  {
    slug: "developers",
    name: "Developers",
    description:
      "Builders of software who refuse to confuse motion with craft. Depth over noise.",
    focus: "Skill, focus, and making things that work.",
    professionTag: "Developer",
  },
  {
    slug: "sales-professionals",
    name: "Sales Professionals",
    description:
      "Those who live in the arena of conversations, objections, and useful asks.",
    focus: "Courage, listening, and clean persuasion.",
    professionTag: "Sales professional",
  },
  {
    slug: "students",
    name: "Students",
    description:
      "Learners in a formal season who want their education to produce a serious adult, not a credential.",
    focus: "Study, character, and the first real responsibilities.",
    professionTag: "Student",
  },
  {
    slug: "martial-artists",
    name: "Martial Artists",
    description:
      "People who train the body as a path — striking, grappling, discipline under pressure.",
    focus: "Humility, toughness, and daily practice.",
    professionTag: "Martial artist",
  },
  {
    slug: "writers",
    name: "Writers",
    description:
      "Those who think on the page and intend their words to change how someone lives.",
    focus: "Honesty, attention, and finishing the work.",
    professionTag: "Writer",
  },
  {
    slug: "builders",
    name: "Builders",
    description:
      "Makers of physical things — trades, workshops, sites, and tools. Work you can put your hand on.",
    focus: "Craft, reliability, and pride in the finished job.",
    professionTag: "Builder / trades",
  },
  {
    slug: "seekers",
    name: "Seekers",
    description:
      "A brotherhood for those whose first work is the inner life — faith, meaning, and a rule they can obey.",
    focus: "Prayer, integrity, and service.",
    professionTag: null,
  },
];

export function recommendBrotherhoodSlug(profession: string, pillar: string, faith: string) {
  const match = BROTHERHOODS.find(
    (item) => item.professionTag && item.professionTag.toLowerCase() === profession.toLowerCase()
  );
  if (match) return match.slug;
  if (pillar === "spirit" || /faith|islam|christian|god|pray/i.test(faith)) return "seekers";
  if (/write|author/i.test(profession)) return "writers";
  if (/code|engineer|dev/i.test(profession)) return "developers";
  if (/found|start/i.test(profession)) return "founders";
  return "builders";
}

export const SEED_POSTS: {
  brotherhoodSlug: string;
  authorName: string;
  kind: "win" | "failure" | "challenge" | "support";
  content: string;
}[] = [
  {
    brotherhoodSlug: "founders",
    authorName: "Yusuf",
    kind: "failure",
    content:
      "I spent six months polishing a landing page and spoke to nobody. This week I called three people. Two said no. One asked a question I could not answer. That is more true than the page ever was.",
  },
  {
    brotherhoodSlug: "founders",
    authorName: "Mara",
    kind: "win",
    content:
      "First invoice paid. It was small. I did the work myself. I slept differently.",
  },
  {
    brotherhoodSlug: "developers",
    authorName: "Leo",
    kind: "challenge",
    content:
      "I am putting the phone in the kitchen until the module ships. If you are also fighting the half-hour of fake research before real work, say so.",
  },
  {
    brotherhoodSlug: "developers",
    authorName: "Amina",
    kind: "support",
    content:
      "Depth is a decision. I deleted two side projects so I can finish one thing that a human will use.",
  },
  {
    brotherhoodSlug: "sales-professionals",
    authorName: "David",
    kind: "win",
    content:
      "Asked for the meeting instead of 'circling back'. They said Thursday. The fear lasted ninety seconds. The story I had been telling myself lasted months.",
  },
  {
    brotherhoodSlug: "students",
    authorName: "Noor",
    kind: "failure",
    content:
      "I treated the degree as the life. It is not. I am adding a craft hour every morning before lectures. Grades without character is a slow leak.",
  },
  {
    brotherhoodSlug: "martial-artists",
    authorName: "Kenji",
    kind: "win",
    content:
      "Got tapped five times. Stayed. The version of me that leaves when it is embarrassing is the one I came here to bury.",
  },
  {
    brotherhoodSlug: "writers",
    authorName: "Helena",
    kind: "challenge",
    content:
      "Five hundred honest words before noon, no publishing. Who is with me this week?",
  },
  {
    brotherhoodSlug: "builders",
    authorName: "Omar",
    kind: "win",
    content:
      "Finished the job I had been stretching into three. The extra days were fear, not craft.",
  },
  {
    brotherhoodSlug: "seekers",
    authorName: "Ibrahim",
    kind: "support",
    content:
      "Fajr on time three days running. Not a personality. A decision. If your practice slipped, begin again at the next appointed hour. No essay required.",
  },
];
