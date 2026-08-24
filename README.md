# ANTISTAGNANT

**The operating system for human excellence.**

The greatest threat to human potential is not failure. It is stagnation.

ANTISTAGNANT is a movement. The software is the vehicle. It helps ambitious people continuously develop **Mind**, **Body**, and **Spirit** — not as a productivity toy, but as a lifelong climb toward self-mastery.

This is not for everyone. It is for people who feel called to more.

---

## What this version is

A production-shaped first expedition of the OS:

| Surface | What it does |
| --- | --- |
| Deep onboarding | Who you are, who you will become, fears, habits, duty, neglected pillar |
| AI assessment | Character profile, growth map, strengths, weaknesses, priorities |
| Momentum | Earned by kind of work — learning 5, reflection 8, action 15, leadership 25, building/service 40. No XP. No coins. |
| Expeditions | Ten missions with real-world quests (customers, training, conversations, making) |
| Quests | Proof of action required to log the work |
| Brotherhoods | Founders, developers, sales, students, martial artists, writers, builders, seekers |
| AI Mentor | Calm, honest, action-oriented. Never cheesy. |
| Council of Wisdom | Franklin, Ibn Khaldun, Mandela, Jobs — principles, next action, reflection |
| Great Figures Library | Biography, principles, lessons, mistakes, decision frameworks |
| Command dashboard | Today's mission, momentum, pillar scores, streak, challenge of the day, brotherhood |

Every feature answers: *does this help somebody become less stagnant and more capable?*

---

## Stack

- Next.js 15 (App Router, Server Actions) · TypeScript · Tailwind CSS v4 · shadcn/ui · Framer Motion
- Local session store by default (`.data/`) so the product runs without keys
- Optional **Supabase** (Postgres + Auth + RLS) — schema in `supabase/migrations/0001_antistagnant.sql`
- Optional **OpenAI** (`gpt-4o-mini`) for assessment, mentor, and council. High-quality local mind if the key is absent.

---

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an account, complete the assessment, log a quest.

To enable hosted auth and AI:

1. Create a Supabase project, run the migration, set `NEXT_PUBLIC_SUPABASE_*`.
2. Set `OPENAI_API_KEY`.
3. Add `http://localhost:3000/auth/callback` as a Supabase redirect URL.

---

## Architecture

```
app/(marketing)     Manifesto, landing, legal
app/(auth)          Enter / begin
app/(app)/onboarding
app/(app)/(main)    Command, expeditions, brotherhoods, mentor, council, figures, character
actions/            Server actions
lib/domain/         Pillars, expeditions, figures, mentor voice, momentum
lib/data/           Local store + repository (the expedition record)
```

The mentor is not a chatbot. It is a standard: wise, calm, practical, honest, action-oriented. Always returns the climber to responsibility.

ANTISTAGNANT is a lifelong commitment to growth.
