import type { Brotherhood, PostKind } from "@/lib/domain/types";

export const POST_KINDS = ["win", "failure", "challenge", "support"] as const satisfies readonly PostKind[];

export const POST_KIND_META: Record<
  PostKind,
  {
    id: PostKind;
    label: string;
    plural: string;
    kicker: string;
    prompt: string;
    placeholder: string;
    empty: string;
    verb: string;
  }
> = {
  win: {
    id: "win",
    label: "Win",
    plural: "Wins",
    kicker: "A finished act",
    prompt: "Name the work that is done. Size does not matter. Theatre does.",
    placeholder: "What did you finish, ship, ask, or keep?",
    empty: "No wins yet. The first one can be small and still count.",
    verb: "Log a win",
  },
  failure: {
    id: "failure",
    label: "Failure",
    plural: "Failures",
    kicker: "A fact, not a collapse",
    prompt: "Say what broke. Keep the lesson attached to a next move.",
    placeholder: "What did you avoid, miss, or get wrong — and what happens next?",
    empty: "No failures posted. Silence here is usually pride, not peace.",
    verb: "Name a failure",
  },
  challenge: {
    id: "challenge",
    label: "Challenge",
    plural: "Challenges",
    kicker: "An invitation with a date",
    prompt: "Invite people into work, not into a mood. Give a body and a deadline.",
    placeholder: "What will we do, by when, and how will we know it is done?",
    empty: "No open challenges. If you need company, set the work.",
    verb: "Open a challenge",
  },
  support: {
    id: "support",
    label: "Support",
    plural: "Support",
    kicker: "Specific, not applause",
    prompt: "A hand is a deed, a question, or a witness. Not a pep talk.",
    placeholder: "What did you see, what will you do, or who are you standing with?",
    empty: "No support yet. Specific help is rarer than likes, and more useful.",
    verb: "Offer support",
  },
};

export const COVENANT = [
  "Wins are finished acts, not moods.",
  "Failures are facts. No collapse, no costume.",
  "Challenges have a date and a body of work.",
  "Support is specific. Applause is noise.",
] as const;

export const OPEN_TRAILS: {
  brotherhoodSlug: string;
  title: string;
  body: string;
}[] = [
  {
    brotherhoodSlug: "founders",
    title: "Three honest conversations before Friday",
    body: "Speak to three people who could pay, refuse, or correct you. Log the asks as wins or failures. Polishing the page does not count.",
  },
  {
    brotherhoodSlug: "developers",
    title: "One module that a human can use",
    body: "Ship a thin slice by Sunday. No new side project. If you cannot demo it, it is still a sketch.",
  },
  {
    brotherhoodSlug: "sales-professionals",
    title: "Ask for the meeting in the room",
    body: "Five useful asks this week. Write the sentence before you pick up the phone. Circling back is not an ask.",
  },
  {
    brotherhoodSlug: "students",
    title: "Craft hour before the lecture",
    body: "Five mornings, one hour of a skill the degree will not give you. Report the hour, not the intention.",
  },
  {
    brotherhoodSlug: "martial-artists",
    title: "Stay when it gets embarrassing",
    body: "Train every session you already paid for. If you get tapped, stay. Post the nights you wanted to leave.",
  },
  {
    brotherhoodSlug: "writers",
    title: "Five hundred honest words before noon",
    body: "No publishing. No audience. Five days. Bring the pages or bring the miss.",
  },
  {
    brotherhoodSlug: "builders",
    title: "Finish the job you have been stretching",
    body: "Close one open piece of work this week. Extra days that are fear, not craft, get named as failure.",
  },
  {
    brotherhoodSlug: "seekers",
    title: "The next appointed hour",
    body: "Keep the practice you already know, on time, for seven days. If it slips, begin again at the next hour. No essay.",
  },
];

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

export function getBrotherhoodDefinition(slug: string) {
  return BROTHERHOODS.find((item) => item.slug === slug) ?? null;
}

export function getOpenTrail(slug: string) {
  return OPEN_TRAILS.find((item) => item.brotherhoodSlug === slug) ?? null;
}

export function isPostKind(value: string | undefined | null): value is PostKind {
  return POST_KINDS.includes(value as PostKind);
}

export function parsePostKind(value: string | undefined | null): PostKind | null {
  if (!value || value === "all") return null;
  return isPostKind(value) ? value : null;
}

export function countByKind<T extends { kind: PostKind }>(posts: T[]) {
  const counts = { win: 0, failure: 0, challenge: 0, support: 0 };
  for (const post of posts) counts[post.kind] += 1;
  return { ...counts, all: posts.length };
}

export function recommendBrotherhoodSlug(profession: string, pillar: string, faith: string) {
  const match = BROTHERHOODS.find(
    (item) => item.professionTag && item.professionTag.toLowerCase() === profession.toLowerCase()
  );
  if (match) return match.slug;
  if (pillar === "spirit" || /faith|islam|christian|god|pray/i.test(faith)) return "seekers";
  if (/write|author|poet/i.test(profession)) return "writers";
  if (/code|engineer|dev/i.test(profession)) return "developers";
  if (/found|start|operator/i.test(profession)) return "founders";
  if (/teach|educat/i.test(profession)) return "students";
  if (/sales|account/i.test(profession)) return "sales-professionals";
  if (/student/i.test(profession)) return "students";
  if (/martial|fight|box|jiu|wrestle/i.test(profession)) return "martial-artists";
  return "builders";
}

export const SEED_POSTS: {
  brotherhoodSlug: string;
  authorName: string;
  kind: PostKind;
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
    brotherhoodSlug: "founders",
    authorName: "Samir",
    kind: "challenge",
    content:
      "Three customer conversations before Friday. Not emails. Voices. Who is running it with me?",
  },
  {
    brotherhoodSlug: "founders",
    authorName: "Leila",
    kind: "support",
    content:
      "Yusuf: the unanswered question is the product. Write it on a card and take it into the next call. I will do the same with mine on Thursday.",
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
    brotherhoodSlug: "developers",
    authorName: "Ravi",
    kind: "win",
    content:
      "Shipped the ugly slice. A colleague used it without me in the room. That is the only demo that counts.",
  },
  {
    brotherhoodSlug: "developers",
    authorName: "June",
    kind: "failure",
    content:
      "I refactored for four hours to avoid one failing test. The test was right. I was hiding. Tomorrow I fix the test first.",
  },
  {
    brotherhoodSlug: "sales-professionals",
    authorName: "David",
    kind: "win",
    content:
      "Asked for the meeting instead of 'circling back'. They said Thursday. The fear lasted ninety seconds. The story I had been telling myself lasted months.",
  },
  {
    brotherhoodSlug: "sales-professionals",
    authorName: "Priya",
    kind: "failure",
    content:
      "I talked for eleven minutes and did not ask a single useful question. They were polite. I learned nothing. Next call: three questions written on paper first.",
  },
  {
    brotherhoodSlug: "sales-professionals",
    authorName: "Chris",
    kind: "challenge",
    content:
      "Five asks this week, out loud, in the room. Post the sentence you will use. No 'just checking in'.",
  },
  {
    brotherhoodSlug: "sales-professionals",
    authorName: "Hana",
    kind: "support",
    content:
      "David's ninety seconds is the whole craft. I am writing the ask before I dial. If you freeze, read the sentence. Then stop talking.",
  },
  {
    brotherhoodSlug: "students",
    authorName: "Noor",
    kind: "failure",
    content:
      "I treated the degree as the life. It is not. I am adding a craft hour every morning before lectures. Grades without character is a slow leak.",
  },
  {
    brotherhoodSlug: "students",
    authorName: "Mateo",
    kind: "win",
    content:
      "Held the seminar without hiding behind notes. Two people disagreed. I stayed in the argument. That is the first adult hour of the term.",
  },
  {
    brotherhoodSlug: "students",
    authorName: "Sana",
    kind: "challenge",
    content:
      "Five craft hours before noon this week — a skill the degree will not hand you. Report the hour, not the plan. Who is in?",
  },
  {
    brotherhoodSlug: "students",
    authorName: "Owen",
    kind: "support",
    content:
      "Noor: I will sit the same hour. Workshop, not scrolling. Send a one-line proof at 8:05. I will send mine.",
  },
  {
    brotherhoodSlug: "martial-artists",
    authorName: "Kenji",
    kind: "win",
    content:
      "Got tapped five times. Stayed. The version of me that leaves when it is embarrassing is the one I came here to bury.",
  },
  {
    brotherhoodSlug: "martial-artists",
    authorName: "Sofia",
    kind: "failure",
    content:
      "Skipped Tuesday because I was 'tired'. I was avoiding a round I lose. I went Wednesday. Losing on purpose is still showing up.",
  },
  {
    brotherhoodSlug: "martial-artists",
    authorName: "Malik",
    kind: "challenge",
    content:
      "Every session you already paid for this week. If you want to leave, stay one more round and then decide. Post the nights you wanted out.",
  },
  {
    brotherhoodSlug: "martial-artists",
    authorName: "Irene",
    kind: "support",
    content:
      "Kenji: staying is the technique. I will be on the mat Thursday. If you tap, we start standing again. No speech.",
  },
  {
    brotherhoodSlug: "writers",
    authorName: "Helena",
    kind: "challenge",
    content:
      "Five hundred honest words before noon, no publishing. Who is with me this week?",
  },
  {
    brotherhoodSlug: "writers",
    authorName: "Jonah",
    kind: "win",
    content:
      "Finished the chapter I had been decorating. It is still rough. It exists. I will cut tomorrow, not invent.",
  },
  {
    brotherhoodSlug: "writers",
    authorName: "Nadia",
    kind: "failure",
    content:
      "I opened the document and researched synonyms for two hours. That is fear in a respectable coat. Tomorrow: one ugly page before coffee.",
  },
  {
    brotherhoodSlug: "writers",
    authorName: "Tomás",
    kind: "support",
    content:
      "Helena: I am in until Friday. I will send a word count, not a paragraph. If you stall, write the true sentence you are avoiding and stop there.",
  },
  {
    brotherhoodSlug: "builders",
    authorName: "Omar",
    kind: "win",
    content:
      "Finished the job I had been stretching into three. The extra days were fear, not craft.",
  },
  {
    brotherhoodSlug: "builders",
    authorName: "Ruth",
    kind: "failure",
    content:
      "Quoted fast, measured once. Came back with the wrong length. I paid for the second trip. Measure twice is not a proverb. It is the job.",
  },
  {
    brotherhoodSlug: "builders",
    authorName: "Diego",
    kind: "challenge",
    content:
      "Close one open job this week that you have been 'almost done' with. Post the finish, or post the excuse. Both are useful.",
  },
  {
    brotherhoodSlug: "builders",
    authorName: "Farah",
    kind: "support",
    content:
      "Omar: I had a half-done fence for nine days. Closed it this morning. If yours is still open, name the last hour of work and put it on the calendar.",
  },
  {
    brotherhoodSlug: "seekers",
    authorName: "Ibrahim",
    kind: "support",
    content:
      "Fajr on time three days running. Not a personality. A decision. If your practice slipped, begin again at the next appointed hour. No essay required.",
  },
  {
    brotherhoodSlug: "seekers",
    authorName: "Clara",
    kind: "win",
    content:
      "Kept the hour I promised and did not announce it. The work was the prayer. The silence afterward was the proof.",
  },
  {
    brotherhoodSlug: "seekers",
    authorName: "Yusra",
    kind: "failure",
    content:
      "I talked about discipline more than I practised it. Two days of commentary, zero appointed hours. I am beginning at the next one. That is all.",
  },
  {
    brotherhoodSlug: "seekers",
    authorName: "Paul",
    kind: "challenge",
    content:
      "Seven days, the practice you already know, on time. If you miss, restart at the next hour. Post the keep or the miss. No theology thread.",
  },
];
