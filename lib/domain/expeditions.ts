import { MOMENTUM_BY_KIND } from "@/lib/domain/momentum";
import type { ExpeditionTemplate, Pillar, QuestKind } from "@/lib/domain/types";

function q(
  title: string,
  description: string,
  kind: QuestKind,
  pillar: Pillar,
  sortOrder: number
): ExpeditionTemplate["quests"][number] {
  return {
    title,
    description,
    kind,
    pillar,
    momentumValue: MOMENTUM_BY_KIND[kind],
    sortOrder,
  };
}

export const EXPEDITION_TEMPLATES: ExpeditionTemplate[] = [
  {
    slug: "launch-first-business",
    title: "Launch My First Business",
    description:
      "Stop rehearsing the idea. Speak to customers, ship something small, and take responsibility for a real offer.",
    pillar: "mind",
    whyItMatters: "A business is a promise kept in public. It trains courage, clarity, and service at once.",
    quests: [
      q("Write the problem in one sentence", "Describe the painful, expensive problem you intend to solve. No product yet. Only the wound.", "reflection", "mind", 1),
      q("Talk to three potential customers", "Have three real conversations. Ask what they tried, what failed, and what they would pay to fix. Take notes.", "action", "mind", 2),
      q("Draft a crude offer", "One page: who it is for, what you will do, what it costs, how they start. Ugly is allowed. Vague is not.", "building", "mind", 3),
      q("Show the offer to someone who will be honest", "Not a cheerleader. Someone who will tell you where it is weak.", "accountability", "spirit", 4),
      q("Ship an MVP to one person", "A landing page, a manual service, a prototype — whatever lets one human receive value this week.", "building", "mind", 5),
      q("Ask for money or a clear no", "An invoice, a pre-order, or a refusal. Ambiguous interest is not progress.", "action", "mind", 6),
      q("Walk for 45 minutes and think in silence", "No podcast. Let the conversations settle. Write three decisions when you return.", "action", "body", 7),
      q("Serve before you scale", "Do the work yourself for your first customer. Excellence at n=1 beats a fantasy at n=1000.", "service", "spirit", 8),
    ],
  },
  {
    slug: "become-fit",
    title: "Become Fit",
    description:
      "Build a body that can carry a serious life — strength, endurance, and the humility of recovery.",
    pillar: "body",
    whyItMatters: "A neglected body eventually taxes the mind and the spirit. Strength is a form of honesty.",
    quests: [
      q("Take honest measurements", "Weigh in, take photos, note sleep, and write how you actually eat. No performance. A baseline.", "reflection", "body", 1),
      q("Complete one difficult workout", "A session that makes you want to negotiate. Finish it anyway. Record what you did.", "action", "body", 2),
      q("Walk or hike for sixty minutes", "Outside if you can. Treat it as training, not a break from life.", "action", "body", 3),
      q("Cook three real meals", "Protein, plants, no delivery. Eat like someone who intends to be around.", "action", "body", 4),
      q("Sleep eight hours twice this week", "Protect the night. Recovery is part of the work, not a reward for it.", "action", "body", 5),
      q("Train with someone stronger", "A class, a coach, a serious friend. Borrow their standard.", "accountability", "body", 6),
      q("Write why your body matters to the people who depend on you", "Fitness is not vanity when it is in service of duty.", "reflection", "spirit", 7),
      q("Teach one movement you learned", "Show a friend a squat, a hinge, a stretch. Teaching locks the skill in.", "leadership", "body", 8),
    ],
  },
  {
    slug: "improve-communication",
    title: "Improve Communication",
    description:
      "Learn to speak clearly, listen without defending, and say the true thing without cruelty.",
    pillar: "mind",
    whyItMatters: "Unspoken thoughts become private prisons. Clear speech is a moral skill.",
    quests: [
      q("Write the conversation you are avoiding", "Full script. What you need to say, what you fear they will say, what you will not do.", "reflection", "mind", 1),
      q("Have the difficult conversation", "In person or on a call. Not a text. Stay until the truth is on the table.", "action", "spirit", 2),
      q("Read ten pages of a demanding writer", "Someone precise. Underline sentences that tell the truth cleanly. Copy one by hand.", "learning", "mind", 3),
      q("Speak to a stranger with full attention", "A shopkeeper, a neighbour, someone in line. Ask a real question. Listen to the answer.", "action", "spirit", 4),
      q("Record yourself explaining an idea for two minutes", "Watch it once. Cut the filler. Record it again.", "action", "mind", 5),
      q("Write a letter you may not send", "Say the complete thing. Then decide, in daylight, whether sending it is service or self-indulgence.", "reflection", "spirit", 6),
      q("Ask for criticism on your speaking or writing", "One person. Specific request. Do not explain it away.", "accountability", "mind", 7),
      q("Teach something you learned this week", "To a colleague, a sibling, a brotherhood. If you cannot teach it, you do not own it.", "leadership", "mind", 8),
    ],
  },
  {
    slug: "become-disciplined",
    title: "Become More Disciplined",
    description:
      "Replace mood with method. Keep small promises until your word becomes a structure you can stand on.",
    pillar: "spirit",
    whyItMatters: "Talent without discipline is decoration. Discipline is how character becomes visible.",
    quests: [
      q("Write the three promises you keep breaking", "Be specific. Times, apps, foods, snooze buttons. No poetry.", "reflection", "spirit", 1),
      q("Complete a digital detox for one evening", "Phone in another room from dinner until sleep. Notice what tries to pull you back.", "action", "spirit", 2),
      q("Wake at a set hour for three mornings", "Same time. No negotiation. Make the bed. Begin.", "action", "body", 3),
      q("Do the avoided task for twenty-five minutes", "The one you have been circling. A timer. No warming up the atmosphere.", "action", "mind", 4),
      q("Train when you do not feel like it", "A short, honest session. Mood is not the client.", "action", "body", 5),
      q("Tell one person your standard for the week", "A single measurable promise. Ask them to check.", "accountability", "spirit", 6),
      q("Finish something unfinished", "A form, a repair, an apology, a drawer. Completion is a muscle.", "building", "spirit", 7),
      q("Keep a silent hour", "No input. Walk, sit, or write. Self-control includes the appetite for stimulation.", "reflection", "spirit", 8),
    ],
  },
  {
    slug: "develop-leadership",
    title: "Develop Leadership",
    description:
      "Leadership is responsibility accepted in public — for a standard, a person, or a piece of work.",
    pillar: "spirit",
    whyItMatters: "If you will not lead the small things, you will not be trusted with the large ones.",
    quests: [
      q("Name the people already in your care", "Family, team, friends who look to you. Write what they actually need from you.", "reflection", "spirit", 1),
      q("Take ownership of one broken thing", "A process, a mess, a silence. Fix it without being asked. Do not advertise it.", "action", "spirit", 2),
      q("Give someone a clear standard", "One expectation, spoken plainly, with a date. Ambiguity is not kindness.", "leadership", "mind", 3),
      q("Ask for an honest report on how you lead", "From someone who has watched you. Listen without rebuttal.", "accountability", "spirit", 4),
      q("Make a decision you have been delaying", "Write the options, choose, inform the people affected, and live with it for a week.", "action", "mind", 5),
      q("Protect someone else's time or dignity", "Intervene, cover, or credit them. Leadership is often a shield.", "service", "spirit", 6),
      q("Train your body as if people depend on your stamina", "A hard session. Tired leaders become careless.", "action", "body", 7),
      q("Teach a skill your people need", "One hour. Prepare it. Leave them more capable than you found them.", "leadership", "mind", 8),
    ],
  },
  {
    slug: "read-25-books",
    title: "Read 25 Books",
    description:
      "Rebuild a mind that can sit with difficulty. Reading is not consumption when it changes how you act.",
    pillar: "mind",
    whyItMatters: "A life without books is a life trapped in the present tense of other people's noise.",
    quests: [
      q("Choose the first three books", "One that forms character, one that trains a skill, one that enlarges the world. Write why each.", "reflection", "mind", 1),
      q("Read ten pages before any screen", "Tomorrow morning. Paper if you can. No phone until the pages are done.", "action", "mind", 2),
      q("Copy a paragraph by hand", "A passage that tells the truth. Writing it slowly is how it enters the body.", "learning", "mind", 3),
      q("Walk and recite what you remember", "No notes. If you cannot say it, you did not read it.", "action", "body", 4),
      q("Write one page of notes that end in an action", "Not a summary. A change you will make because of the book.", "reflection", "spirit", 5),
      q("Talk to someone about the argument, not the vibe", "A real discussion. Defend or revise a claim.", "action", "mind", 6),
      q("Finish the first book", "Close it. Write three sentences: what is true, what is false, what you will do.", "building", "mind", 7),
      q("Give a book to someone who needs it", "With a note. Reading becomes leadership when it is shared.", "service", "spirit", 8),
    ],
  },
  {
    slug: "improve-faith",
    title: "Improve My Faith",
    description:
      "Treat the inner life as seriously as the résumé. Prayer, scripture, service, and a conscience that can still be wounded.",
    pillar: "spirit",
    whyItMatters: "Without a vertical axis, ambition collapses into appetite.",
    quests: [
      q("Name what you actually believe", "Not what you post. Write it. Include the doubts. Honesty is the first reverence.", "reflection", "spirit", 1),
      q("Keep a morning practice for three days", "Prayer, scripture, or silent attention — the same place, the same time.", "action", "spirit", 2),
      q("Read a demanding religious or philosophical text", "Ten pages. Slow. Let it contradict you.", "learning", "spirit", 3),
      q("Serve someone who cannot repay you", "A task, a visit, a gift of time. Faith that never leaves the self is theory.", "service", "spirit", 4),
      q("Make amends for one small wrong", "A message, a repayment, an apology. Integrity is faith with a spine.", "action", "spirit", 5),
      q("Fast from a comfort for a day", "Food, scrolling, or a habit you use to numb. Notice what rushes in.", "action", "body", 6),
      q("Speak with someone further along the path", "A mentor, an elder, an imam, a priest, a serious friend. Ask one real question.", "accountability", "spirit", 7),
      q("Write a rule of life for the next thirty days", "Prayer, work, body, people. Short enough to obey.", "building", "spirit", 8),
    ],
  },
  {
    slug: "build-confidence",
    title: "Build Confidence",
    description:
      "Confidence is not a mood you wait for. It is evidence you collect by doing the thing that scares you.",
    pillar: "spirit",
    whyItMatters: "People who wait to feel ready never become the person they admire.",
    quests: [
      q("List the evidence you already have", "Times you were afraid and acted. Keep the list. Memory is a poor historian of courage.", "reflection", "spirit", 1),
      q("Do one visible thing you have been hiding", "Publish, introduce yourself, ask, apply, lift in public. Be seen.", "action", "spirit", 2),
      q("Speak to a stranger", "A genuine exchange. Eye contact. A question. Stay in the discomfort for one extra beat.", "action", "spirit", 3),
      q("Train hard enough to shake", "Strength or combat or a hill. The body teaches the mind that fear can be survived.", "action", "body", 4),
      q("Ask for something you might be refused", "A meeting, a rate, a chance. Hear no without collapsing.", "action", "mind", 5),
      q("Stand in front of a camera and tell the truth for two minutes", "Who you are becoming. Do not perform. Then watch it once.", "action", "mind", 6),
      q("Help someone else go first", "Introduce them, encourage a first step, hold a standard. Confidence grows when it is given away.", "leadership", "spirit", 7),
      q("Keep a promise that nobody else will notice", "Private integrity is the root of public ease.", "accountability", "spirit", 8),
    ],
  },
  {
    slug: "learn-sales",
    title: "Learn Sales",
    description:
      "Sales is service with a spine — finding a real need and asking clearly to be useful.",
    pillar: "mind",
    whyItMatters: "If you cannot persuade, your ideas remain private hobbies.",
    quests: [
      q("Write who you help and what they want", "A person, a pain, a desired outcome. If you cannot name them, you cannot serve them.", "reflection", "mind", 1),
      q("Have three discovery conversations", "No pitch. Questions. Listen for the cost of the problem.", "action", "mind", 2),
      q("Read ten pages on influence or negotiation", "Take notes on one principle you will actually use tomorrow.", "learning", "mind", 3),
      q("Make a clear ask", "A call, a meeting, a yes or no. Do not hide inside 'just checking in'.", "action", "mind", 4),
      q("Write the objections you fear and answer them", "Price, timing, trust. Honest answers only.", "reflection", "mind", 5),
      q("Follow up the same day", "A short note that is useful. Persistence is respect when it is not needy.", "accountability", "spirit", 6),
      q("Walk before the hard call", "Ten minutes outside. Settle the body. Then make the call.", "action", "body", 7),
      q("Teach a colleague one question that worked", "Share the craft. Sales becomes leadership when it is not a secret.", "leadership", "mind", 8),
    ],
  },
  {
    slug: "become-financially-strong",
    title: "Become Financially Strong",
    description:
      "See the numbers without flinching. Spend like a steward. Build something that outlives a mood.",
    pillar: "mind",
    whyItMatters: "Money disorder is often character disorder wearing a spreadsheet.",
    quests: [
      q("Write every number", "Income, debts, spending last month. Sit with it until the shame passes and the facts remain.", "reflection", "mind", 1),
      q("Cut one leak today", "A subscription, a habit, a convenience. Redirect the money toward a named purpose.", "action", "mind", 2),
      q("Have the money conversation you have been avoiding", "Partner, parent, accountant, yourself. Clarity over comfort.", "action", "spirit", 3),
      q("Define enough", "A number and a life. Without enough, more is a treadmill.", "reflection", "spirit", 4),
      q("Do a piece of paid or payable work", "Invoice, extra shift, a small offer. Agency begins with a transaction.", "building", "mind", 5),
      q("Learn one principle of stewardship", "Ten pages. Interest, risk, or charity. Write how it changes next month.", "learning", "mind", 6),
      q("Move your body before you open the accounts", "Anxiety lies. Blood flow tells a better story.", "action", "body", 7),
      q("Give a small, deliberate amount", "To a person or a cause. Strength that never gives becomes hoarding.", "service", "spirit", 8),
    ],
  },
];

export function getExpeditionTemplate(slug: string) {
  return EXPEDITION_TEMPLATES.find((item) => item.slug === slug) ?? null;
}

export function recommendExpeditionSlug(pillar: Pillar, ambitions: string, avoided: string) {
  const haystack = `${ambitions} ${avoided}`.toLowerCase();
  const scored = EXPEDITION_TEMPLATES.map((template) => {
    let score = template.pillar === pillar ? 3 : 0;
    for (const word of template.title.toLowerCase().split(" ")) {
      if (word.length > 4 && haystack.includes(word)) score += 2;
    }
    if (haystack.includes("business") && template.slug === "launch-first-business") score += 4;
    if (haystack.includes("fit") && template.slug === "become-fit") score += 4;
    if ((haystack.includes("speak") || haystack.includes("communicat")) && template.slug === "improve-communication") score += 4;
    if (haystack.includes("disciplin") && template.slug === "become-disciplined") score += 4;
    if (haystack.includes("lead") && template.slug === "develop-leadership") score += 4;
    if (haystack.includes("read") && template.slug === "read-25-books") score += 4;
    if (haystack.includes("faith") || haystack.includes("god") || haystack.includes("pray")) {
      if (template.slug === "improve-faith") score += 4;
    }
    if (haystack.includes("confidence") || haystack.includes("afraid")) {
      if (template.slug === "build-confidence") score += 3;
    }
    if (haystack.includes("sales") && template.slug === "learn-sales") score += 4;
    if ((haystack.includes("money") || haystack.includes("financ")) && template.slug === "become-financially-strong") score += 4;
    return { slug: template.slug, score };
  }).sort((a, b) => b.score - a.score);
  return scored[0]?.slug ?? "become-disciplined";
}
