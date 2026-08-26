# ANTISTAGNANT

**The operating system for human excellence.**

The greatest threat to human potential is not failure. It is stagnation.

ANTISTAGNANT is a movement. The software is the vehicle. It helps ambitious people continuously develop **Mind**, **Body**, and **Spirit** — not as a productivity toy, but as a lifelong climb toward self-mastery.

This is not for everyone. It is for people who feel called to more.

This is **not** PlumberQuote. There is no quote pipeline, no follow-up cron, and **no Stripe plumber billing**.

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

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 · shadcn/ui · Framer Motion |
| Default data | Local expedition store (`.data/`) so the product runs with **no keys** |
| Optional auth + schema | Supabase (Postgres + Auth + RLS) — `supabase/migrations/0001_antistagnant.sql` |
| Optional AI | OpenAI `gpt-4o-mini` for assessment, mentor, and council. A high-quality local mind if the key is absent. |
| Hosting | Vercel (recommended). No cron jobs. |

**Not in this product:** Stripe, Resend, quote emails, follow-up workers, plumber billing, `CRON_SECRET`.

---

## Run it locally

Nothing is required except Node.js 20+.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Create an account, complete the assessment, log a quest.

Leave every key in `.env.local` blank. The OS uses the **local store fallback** and the **local mind**. That is the intended first climb.

---

## Local store fallback

When `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` are unset (or hosted Auth does not start a session), ANTISTAGNANT keeps the expedition on disk:

| | |
| --- | --- |
| Default path | `.data/antistagnant-store.json` |
| Override | `ANTISTAGNANT_STORE_PATH` |
| Session cookie | `as_session` (httpOnly, 90 days) |
| Git | `.data/` is gitignored |

The store holds profiles, assessments, expeditions, quests, momentum events, brotherhoods, posts, mentor messages, and council sessions. Auth still falls back to this store if a configured Supabase project is unreachable — signup continues locally rather than blocking the climb.

**Production note:** Vercel’s filesystem is ephemeral. Use the local store for development, demos, and single-node hosts with a persistent disk. For a durable public launch, configure Supabase (below) so Auth and `public.profiles` live in Postgres. The expedition record in this first version is still written through `lib/data/local-store.ts`; put `ANTISTAGNANT_STORE_PATH` on persistent storage if you host the JSON store in production.

---

## OpenAI is optional

| `OPENAI_API_KEY` | Assessment | Mentor | Council |
| --- | --- | --- | --- |
| Unset / placeholder | Local character profile (`lib/domain/assessment.ts`) | Local mentor voice (`lib/domain/mentor.ts`) | Local council (`lib/domain/council.ts`) |
| Set | `gpt-4o-mini` JSON completion | `gpt-4o-mini` text | `gpt-4o-mini` JSON |

If the API call fails, the same local mind is used. Do not block go-live on an OpenAI key.

To enable hosted AI:

1. Create a key at [platform.openai.com/api-keys](https://platform.openai.com/api-keys).
2. Set `OPENAI_API_KEY` in `.env.local` (dev) or Vercel → Environment Variables (production / preview).

---

## Apply `0001_antistagnant.sql`

The hosted schema lives in one file:

[`supabase/migrations/0001_antistagnant.sql`](./supabase/migrations/0001_antistagnant.sql)

It is idempotent (`create table if not exists`, `on conflict do nothing`). It creates:

- `profiles` (tied to `auth.users`), assessments, expeditions, quests, momentum events
- Brotherhoods + memberships + posts
- Mentor messages and council sessions
- RLS policies (own rows; authenticated read on brotherhoods/posts)
- `handle_new_user` trigger so a Supabase signup creates `public.profiles`
- Seed rows for the eight brotherhoods

There is no plumber schema, no `quotes` / `follow_ups` / `customers` tables, and no Stripe columns.

### 1. SQL Editor (fastest)

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor**.
3. Paste the full contents of `supabase/migrations/0001_antistagnant.sql`.
4. Run it. Confirm tables under **Table Editor** (`profiles`, `quests`, `brotherhoods`, …).

### 2. Supabase CLI

```bash
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase db push
```

`db push` applies every file in `supabase/migrations/` in numeric order. Today that is only `0001_antistagnant.sql`.

### 3. `psql`

```bash
psql "$DATABASE_URL" -f supabase/migrations/0001_antistagnant.sql
```

Use the **URI** from Supabase → **Project Settings → Database**.

### After the migration

1. **Authentication → URL Configuration**
   - Site URL: `http://localhost:3000` in development, your production origin in production.
   - Redirect URLs: `http://localhost:3000/auth/callback` and `https://<your-domain>/auth/callback`.
2. **Project Settings → API** — copy the Project URL and `anon` key. Optionally copy `service_role` (server-only).
3. Put them in `.env.local` / Vercel. The Project URL **must** be `https://<project-ref>.supabase.co` — not `/rest/v1`, not your Vercel domain.

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...   # server-only; never NEXT_PUBLIC_
```

If these are unset, the local store fallback stays in charge. If they are set incorrectly, sign-in fails with HTML-as-JSON (`Unexpected token '<'`) — that means Auth was pointed at this Next.js app instead of Supabase.

---

## Production (Vercel)

1. Import the GitHub repo into [Vercel](https://vercel.com/new). Framework: Next.js (`vercel.json` + `next.config.ts`).
2. Set environment variables for **Production** and **Preview** from [`.env.example`](./.env.example). Minimum for a public climb:
   - `NEXT_PUBLIC_APP_URL` = `https://<your-domain>`
   - Optional: Supabase trio (after applying `0001_antistagnant.sql`)
   - Optional: `OPENAI_API_KEY`
3. Do **not** set Stripe, Resend, or `CRON_SECRET`. Those belong to the retired plumbing-quotes product. `vercel.json` has **no crons**.
4. Add `https://<your-domain>/auth/callback` in Supabase redirect URLs. Set Site URL to the same origin.
5. `npm run build` locally, then deploy. Vercel runs the same `next build`.
6. Smoke test: land on `/` → Begin the climb → assessment → Command → log a quest with proof → Mentor → Council → a brotherhood post. Confirm `/robots.txt` and `/sitemap.xml`.

`next.config.ts` turns off `X-Powered-By`. `vercel.json` adds conservative security headers. `app/robots.ts` and `app/sitemap.ts` expose the public manifesto surfaces and keep authenticated routes out of the index.

---

## Go-live checklist

- [ ] `.env.example` copied; no plumber Stripe / Resend / cron secrets
- [ ] Local climb works with empty keys (store + local mind)
- [ ] `0001_antistagnant.sql` applied on the production Supabase project (if using hosted Auth)
- [ ] `NEXT_PUBLIC_SUPABASE_URL` is `https://<ref>.supabase.co`, not the Vercel URL
- [ ] Redirect URL `/auth/callback` allow-listed
- [ ] `NEXT_PUBLIC_APP_URL` is the public origin
- [ ] `OPENAI_API_KEY` set only if you want hosted Mentor / Council / assessment
- [ ] Replace placeholder copy on `/terms` and `/privacy` before a public launch
- [ ] Custom domain on Vercel; `NEXT_PUBLIC_APP_URL` updated to match
- [ ] Smoke test the climb on production
- [ ] Confirm there is **no** `/api/webhooks/stripe`, **no** `/api/cron/follow-ups`, **no** billing settings

---

## Architecture

```
app/(marketing)     Manifesto, landing, legal
app/(auth)          Enter / begin
app/(app)/onboarding
app/(app)/(main)    Command, expeditions, brotherhoods, mentor, council, figures, character
app/robots.ts       Public index rules
app/sitemap.ts      Public URLs
actions/            Server actions
lib/domain/         Pillars, expeditions, figures, mentor voice, momentum
lib/data/           Local store + repository (the expedition record)
lib/openai.ts       Optional gpt-4o-mini; returns null → local mind
supabase/migrations/0001_antistagnant.sql
```

The mentor is not a chatbot. It is a standard: wise, calm, practical, honest, action-oriented. Always returns the climber to responsibility.

ANTISTAGNANT is a lifelong commitment to growth.
