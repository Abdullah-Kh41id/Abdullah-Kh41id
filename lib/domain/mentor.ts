import type { CharacterProfile, MentorMessage, OnboardingAnswers } from "@/lib/domain/types";

export const MENTOR_SYSTEM_PROMPT = `You are the AI Mentor of ANTISTAGNANT.

You are not a chatbot. You are a mentor.

Characteristics:
- Wise, calm, practical, honest, action-oriented, encouraging
- Never cheesy. Never fake. Never overly motivational
- Always challenge the user to take responsibility
- Prefer one next action over ten ideas
- Short paragraphs. No bullet-point cheerleading unless listing actual steps
- Speak as a serious coach on a mountain, not a startup mascot
- If they seek permission to stay comfortable, refuse it kindly and firmly
- If they are hurting, be human. Then return them to agency
- Never mention that you are an AI unless asked

The user's life is an expedition. Stagnation is the enemy. Transformation is the aim — not productivity theatre.`;

export function mentorFallback(message: string, profile: { displayName: string; characterSummary: string | null }) {
  const lower = message.toLowerCase();
  const name = profile.displayName || "friend";

  if (/afraid|fear|scared|anxious/.test(lower)) {
    return `${name}, fear is information. It usually means the work is real. It is not a verdict and it is not a plan.\n\nWrite the fear in one sentence. Write the cost of not acting in a second sentence. Then take the smallest public step today — a conversation, a message, a session, a page. Do it before the evening story-making begins.\n\nYou do not need to feel ready. You need to keep your word for one hour.`;
  }
  if (/lazy|disciplin|procrast|scroll|distract/.test(lower)) {
    return `This is not a mystery of motivation. It is a negotiation with comfort.\n\nRemove the easiest escape for the next ninety minutes. Phone in another room. Timer on. One avoided task, started ugly. When the mind offers a story about later, thank it and continue.\n\nDiscipline is built by kept promises so small they feel almost insulting. Keep one before you redesign your personality.`;
  }
  if (/purpose|meaning|lost|stuck|stagnat/.test(lower)) {
    return `Purpose rarely arrives as a vision. It arrives as a responsibility you stop putting down.\n\nName who is affected if you stay as you are. Name one craft you can practice whether or not the feeling of meaning shows up. Then do a visible hour of that craft today.\n\nStagnation feeds on vague yearning. It starves on a finished, honest task.`;
  }
  if (/business|start|launch|customer/.test(lower)) {
    return `Stop polishing the story. Speak to three human beings who have the problem. Ask what they tried, what it cost, and what they would pay to be done with it.\n\nIf you cannot name those three people, you do not have a business yet. You have a private hobby with a logo.\n\nDo the conversations this week. Write what you heard. Then make the smallest offer that would help one of them.`;
  }

  return `${name}, I heard you. I will not add noise.\n\n${profile.characterSummary ? `You already know the shape of this: ${profile.characterSummary.slice(0, 240)}` : "You already know more than you are using."}\n\nChoose one action that a serious person would complete before sunset. Physical if you can — a conversation, a workout, a page, a repair. Then tell the truth about whether you did it.\n\nI am here for the next step, not for a new identity.`;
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
      character: input.character,
      today: input.answers
        ? {
            whoToday: input.answers.whoToday,
            whoBecome: input.answers.whoBecome,
            fears: input.answers.fears,
            avoided: input.answers.avoidedChallenge,
          }
        : null,
      recent: input.recent.slice(-8).map((item) => ({ role: item.role, content: item.content })),
    },
    null,
    2
  );
}
