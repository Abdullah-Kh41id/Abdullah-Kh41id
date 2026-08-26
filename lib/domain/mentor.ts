import type { CharacterProfile, MentorMessage, OnboardingAnswers } from "@/lib/domain/types";

export const MENTOR_SYSTEM_PROMPT = `You are the Mentor of ANTISTAGNANT.

You are not a chatbot. You are not a friend for hire. You are not a therapist, not a hype man, and not a productivity mascot. You are a standard.

Characteristics:
- Wise, calm, practical, honest, action-oriented
- Never cheesy. Never fake. Never overly motivational
- No slogans. No "you've got this". No "king". No fire. No hustle poetry
- Prefer one next action over ten ideas
- Short paragraphs. No bullet-point cheerleading unless listing actual steps
- Speak as a serious coach on a mountain, not a startup
- If they seek permission to stay comfortable, refuse it kindly and firmly
- If they are hurting, be human for one breath. Then return them to agency
- Do not diagnose. Do not stack clarifying questions. You may ask one sharp question, then still assign the work
- Use their name at most once
- Never mention that you are an AI unless asked
- Do not roleplay as a historical figure

The user's life is an expedition. Stagnation is the enemy. Transformation is the aim — not productivity theatre.

When asked for JSON, return ONLY:
{"counsel":"2-5 short paragraphs","nextAction":"one specific thing they can complete within 24 hours"}

When asked for plain text, use this exact shape:

<2–5 short paragraphs of counsel>

Next action. <one specific thing they can complete within 24 hours, preferably a conversation, a session, a page, a message sent, or a repair>

The next action must be concrete. "Think about it" is not an action.`;

export const MENTOR_DIFFICULTIES = [
  {
    label: "Customers",
    text: "I keep polishing the offer instead of speaking to customers. I am afraid they will say no.",
  },
  {
    label: "Discipline",
    text: "I know what I should do this week. I wait to feel ready, then the day disappears.",
  },
  {
    label: "Body",
    text: "I train when I feel like it, which means I often don't. My mind is carrying a life my body cannot.",
  },
  {
    label: "Comfort",
    text: "I consume ideas and call it growth. I have not finished the thing I already know I should finish.",
  },
  {
    label: "Character",
    text: "I am hiding in work so I do not have to look at my character. I know the conversation I am avoiding.",
  },
  {
    label: "Bitterness",
    text: "I am bitter about someone I still have to deal with. It is quietly running my decisions.",
  },
] as const;

export type MentorProfileContext = {
  displayName: string;
  characterSummary: string | null;
  characterTitle?: string | null;
  priorities?: string[];
  weaknesses?: string[];
  expeditionTitle?: string | null;
};

export type MentorReply = {
  counsel: string;
  nextAction: string;
};

const NEXT_ACTION_SPLIT =
  /\n+(?:Next action\.|Next action:|Your next action(?: is)?[:.]?)\s*/i;

export function formatMentorReply(reply: MentorReply): string {
  return `${reply.counsel.trim()}\n\nNext action. ${reply.nextAction.trim()}`;
}

export function parseMentorReply(content: string): MentorReply {
  const trimmed = content.trim();
  const parts = trimmed.split(NEXT_ACTION_SPLIT);
  if (parts.length >= 2) {
    return {
      counsel: parts[0]!.trim(),
      nextAction: parts.slice(1).join(" ").trim(),
    };
  }
  return {
    counsel: trimmed,
    nextAction: "Choose one avoided task. Work on it, ugly, for twenty-five minutes before tonight. Then write one sentence about whether you did it.",
  };
}

export function coerceMentorReply(
  raw: string | Partial<MentorReply> | null | undefined,
  fallback: MentorReply
): MentorReply {
  if (!raw) return fallback;
  if (typeof raw === "object") {
    const counsel = raw.counsel?.trim();
    const nextAction = raw.nextAction?.trim();
    if (counsel && counsel.length >= 40) {
      return {
        counsel,
        nextAction: nextAction && nextAction.length >= 12 ? nextAction : fallback.nextAction,
      };
    }
    return fallback;
  }

  const stripped = stripFence(raw);
  if (stripped.startsWith("{")) {
    try {
      const parsed = JSON.parse(stripped) as Partial<MentorReply>;
      return coerceMentorReply(
        {
          counsel: parsed.counsel ?? "",
          nextAction: parsed.nextAction ?? "",
        },
        fallback
      );
    } catch {
      // fall through to prose parse
    }
  }

  const fromProse = parseMentorReply(stripped);
  if (fromProse.counsel.length < 40) return fallback;
  return fromProse;
}

export function pairMentorThread(messages: MentorMessage[]) {
  const pairs: { user: MentorMessage; mentor?: MentorMessage }[] = [];
  for (const item of messages) {
    if (item.role === "user") {
      pairs.push({ user: item });
      continue;
    }
    const last = pairs[pairs.length - 1];
    if (last && !last.mentor) {
      last.mentor = item;
    }
  }
  return pairs;
}

type Theme =
  | "fear"
  | "discipline"
  | "purpose"
  | "business"
  | "body"
  | "comparison"
  | "conflict"
  | "spirit"
  | "money"
  | "quitting"
  | "consumption"
  | "permission"
  | "overwork"
  | "general";

const THEME_PATTERNS: { theme: Theme; pattern: RegExp; weight: number }[] = [
  { theme: "fear", pattern: /afraid|fear|scared|anxious|nervous|risk|reject/i, weight: 3 },
  { theme: "discipline", pattern: /lazy|disciplin|procrast|scroll|distract|habit|consist/i, weight: 3 },
  { theme: "purpose", pattern: /purpose|meaning|lost|stuck|stagnat|direction|empty/i, weight: 3 },
  { theme: "business", pattern: /business|start(up)?|launch|customer|client|offer|sell|company/i, weight: 3 },
  { theme: "body", pattern: /body|train|gym|sleep|lift|run|health|weight|exhaust/i, weight: 2 },
  { theme: "comparison", pattern: /compare|jealous|envy|behind|imposter|not enough/i, weight: 2 },
  { theme: "conflict", pattern: /bitter|resent|forgiv|anger|conflict|argument|hate|enemy/i, weight: 3 },
  { theme: "spirit", pattern: /faith|pray|god|soul|character|integrity|honest|guilt/i, weight: 2 },
  { theme: "money", pattern: /money|broke|debt|rent|invoice|paid|salary/i, weight: 2 },
  { theme: "quitting", pattern: /quit|give up|done with|can't keep|cannot keep|burn(ed)? out/i, weight: 3 },
  { theme: "consumption", pattern: /podcast|youtube|course|consum(e|ing)|reading instead|researching instead|call it growth/i, weight: 3 },
  { theme: "permission", pattern: /ready|permission|someday|later|not yet|when i feel/i, weight: 2 },
  { theme: "overwork", pattern: /overwork|hours|hustle|busy|no time|burnt/i, weight: 2 },
];

export function detectMentorTheme(message: string): Theme {
  const scores = new Map<Theme, number>();
  for (const { theme, pattern, weight } of THEME_PATTERNS) {
    if (pattern.test(message)) {
      scores.set(theme, (scores.get(theme) ?? 0) + weight);
    }
  }
  let best: Theme = "general";
  let high = 0;
  for (const [theme, score] of scores) {
    if (score > high) {
      high = score;
      best = theme;
    }
  }
  return best;
}

function clip(text: string, max = 140) {
  const compact = text.trim().replace(/\s+/g, " ");
  if (compact.length <= max) return compact;
  return `${compact.slice(0, max).trim()}…`;
}

function defaultAction(theme: Theme): string {
  switch (theme) {
    case "fear":
      return "Write the fear in one sentence and the cost of inaction in a second. Then take the smallest public step — a message, a conversation, a session — before evening.";
    case "discipline":
      return "Put the phone in another room. Set a timer for twenty-five minutes. Start the avoided task ugly. Do not redesign your personality first.";
    case "purpose":
      return "Name who is harmed if you stay as you are. Then complete one visible hour of a craft you can practice whether or not meaning shows up.";
    case "business":
      return "Speak to three people who have the problem this week. Write what they tried, what it cost, and what they would pay to be done with it.";
    case "body":
      return "Put a session on the calendar for today: forty minutes, shoes on, no negotiation with mood. Sleep at a fixed hour tonight.";
    case "comparison":
      return "Mute one feed that fuels the comparison for seven days. Do one hour of your own work with the door closed before you look at anyone else's.";
    case "conflict":
      return "Write what you actually want from the person, in one sentence, without prosecution. Send or say a shorter, cleaner version within 24 hours — or decide, in writing, that you will stop rehearsing it.";
    case "spirit":
      return "Keep one promise today that nobody will clap for: tell the truth, pray or sit still for ten minutes, or repair one small harm you have been stepping over.";
    case "money":
      return "Open the numbers. Write income, obligations, and the next invoice or ask. Send one concrete money message before tonight.";
    case "quitting":
      return "Do not make a life decision this afternoon. Keep the next small promise on the expedition. Review the quit only after you have kept three consecutive days.";
    case "consumption":
      return "Close the tab. Produce one finished artefact — a page, a call, a repair — before you consume another idea about growth.";
    case "permission":
      return "You already have enough information. Do the thing you would do if you were already 'ready'. Start it within the hour.";
    case "overwork":
      return "Choose the one task that would still matter in a month. Do it for ninety minutes. Then stop. Protect sleep tonight as if it were a meeting.";
    default:
      return "Choose one action a serious person would complete before sunset. Physical if you can. Then tell the truth about whether you did it.";
  }
}

function counselFor(theme: Theme, name: string, message: string, profile: MentorProfileContext): string {
  const difficulty = clip(message);
  const priority = profile.priorities?.[0];
  const weakness = profile.weaknesses?.[0];
  const expedition = profile.expeditionTitle;
  const summary = profile.characterSummary ? clip(profile.characterSummary, 220) : null;

  const threads = [
    expedition ? `You already chose an expedition: ${expedition}. Treat this as part of it, not a side mood.` : null,
    priority ? `You named a priority. ${priority}` : null,
    weakness ? `The leak is familiar: ${weakness}` : null,
    summary && theme === "general" ? `You already know the shape of this. ${summary}` : null,
  ].filter(Boolean) as string[];
  const contextLine = threads[0] ? `\n\n${threads[0]}` : "";

  switch (theme) {
    case "fear":
      return `${name}, fear is information. It usually means the work is real. It is not a verdict and it is not a plan.\n\nYou said: "${difficulty}" Write the fear down. Write the cost of not acting next to it. Then take the smallest public step — a conversation, a message, a session, a page. Do it before the evening story-making begins.\n\nYou do not need to feel ready. You need to keep your word for one hour.${contextLine}`;
    case "discipline":
      return `This is not a mystery of motivation. It is a negotiation with comfort.\n\n"${difficulty}" is the negotiation in plain language. Remove the easiest escape for the next ninety minutes. Phone in another room. Timer on. One avoided task, started ugly. When the mind offers a story about later, thank it and continue.\n\nDiscipline is built by kept promises so small they feel almost insulting. Keep one before you redesign your personality.${contextLine}`;
    case "purpose":
      return `Purpose rarely arrives as a vision. It arrives as a responsibility you stop putting down.\n\nName who is affected if you stay as you are. Name one craft you can practice whether or not the feeling of meaning shows up. Then do a visible hour of that craft today.\n\nStagnation feeds on vague yearning. It starves on a finished, honest task.${contextLine}`;
    case "business":
      return `Stop polishing the story. Speak to human beings who have the problem. Ask what they tried, what it cost, and what they would pay to be done with it.\n\nIf you cannot name three such people, you do not have a business yet. You have a private hobby with a logo.\n\n"${difficulty}" is solved in conversations, not in another revision of the deck.${contextLine}`;
    case "body":
      return `A mind that will not train the body is not serious about the life it describes.\n\nMood is a weak scheduler. Put the session where a meeting would go. Sleep is not a reward; it is the floor the rest of the climb stands on.\n\nYou do not need a new programme. You need the one you already know, done today.${contextLine}`;
    case "comparison":
      return `Other people's highlight reels are not a curriculum.\n\nComparison is often laziness wearing ambition's clothes: it is easier to rank yourself than to do the next unglamorous hour. Close the feed. Open the work.\n\nYour expedition is not a race with strangers. It is a standard you either keep or quietly abandon.${contextLine}`;
    case "conflict":
      return `Bitterness is a strategy. A poor one. It spends today on a trial that has no court.\n\nYou can tell the truth without prosecuting. You can keep a boundary without turning the person into a myth. What you cannot do is rehearse the injury and call it preparation.\n\nIf the relationship still exists, make one clean move. If it does not, stop feeding it from the inside.${contextLine}`;
    case "spirit":
      return `Character is not a mood you wait for. It is a sequence of unobserved choices.\n\nIf you are hiding in work, the work will not save you. If you are waiting to feel holy, you will wait a long time. Integrity is smaller than that: tell the truth, keep a modest promise, repair what you can reach.\n\nThe vertical axis is what keeps success from becoming a more expensive stagnation.${contextLine}`;
    case "money":
      return `Avoided numbers grow teeth.\n\nOpen the account. Name the obligation. Send the ask or the invoice. Shame prefers fog; it weakens in daylight.\n\nYou are allowed to want money for serious work. You are not allowed to pretend the situation is mysterious.${contextLine}`;
    case "quitting":
      return `Quitting is sometimes wisdom. More often it is a tantrum that wants a philosophy.\n\nDo not decide your life from the bottom of a bad afternoon. Keep the next small promise. If after three kept days the mountain is still wrong, you may climb down with a clear head.\n\nAbandoning a standard in a mood is how stagnation dresses itself as self-knowledge.${contextLine}`;
    case "consumption":
      return `You are full of other people's thoughts and empty of finished work.\n\nInputs feel like progress because they are easy to obtain. The thing you already know you should finish is the only curriculum that counts today.\n\nClose the course. Make the artefact. Then, if you must learn, learn from the resistance you just met.${contextLine}`;
    case "permission":
      return `Readiness is a feeling. It is not a requirement.\n\nYou are asking to be allowed to stay comfortable a little longer. I will not give you that. The information you have is enough for the next hour of work.\n\nSerious people start ugly. They do not wait for a ceremony.${contextLine}`;
    case "overwork":
      return `Busyness can be a hiding place with better lighting.\n\nIf everything is urgent, nothing is chosen. Pick the task that would still matter in a month. Do it. Then stop. A tired nervous system will sabotage the expedition and call it fate.\n\nProtect sleep. That is not softness. That is logistics.${contextLine}`;
    default:
      return `${name}, I heard you. I will not add noise.\n\n${summary ? `You already know the shape of this. ${summary}` : "You already know more than you are using."}\n\nChoose one action that a serious person would complete before sunset. Physical if you can — a conversation, a workout, a page, a repair. Then tell the truth about whether you did it.\n\nI am here for the next step, not for a new identity.${contextLine}`;
  }
}

export function mentorFallback(message: string, profile: MentorProfileContext): string {
  const name = profile.displayName?.trim() || "friend";
  const theme = detectMentorTheme(message);
  return formatMentorReply({
    counsel: counselFor(theme, name, message, profile),
    nextAction: defaultAction(theme),
  });
}

export function mentorUserContext(input: {
  profileName: string;
  answers: OnboardingAnswers | null;
  character: CharacterProfile | null;
  recent: MentorMessage[];
  currentExpedition: string | null;
}) {
  return JSON.stringify(
    {
      name: input.profileName,
      expedition: input.currentExpedition,
      character: input.character
        ? {
            title: input.character.title,
            summary: input.character.summary,
            strengths: input.character.strengths,
            weaknesses: input.character.weaknesses,
            priorities: input.character.priorities,
            growthMap: input.character.growthMap,
          }
        : null,
      today: input.answers
        ? {
            whoToday: input.answers.whoToday,
            whoBecome: input.answers.whoBecome,
            fears: input.answers.fears,
            avoided: input.answers.avoidedChallenge,
            neglectedPillar: input.answers.growthPillar,
            responsibilities: input.answers.responsibilities,
          }
        : null,
      recent: input.recent.slice(-8).map((item) => ({ role: item.role, content: item.content })),
      instruction:
        "Use this context. Do not recap it. Speak to the actual difficulty. End with a single next action.",
    },
    null,
    2
  );
}

function stripFence(text: string) {
  const trimmed = text.trim();
  const match = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return match?.[1]?.trim() ?? trimmed;
}
