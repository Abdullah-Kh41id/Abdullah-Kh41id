# PlumberQuote AI

**Win More Plumbing Jobs.**

Create professional plumbing quotes in 60 seconds and automatically follow up
until the customer accepts or declines. Built exclusively for solo plumbers
and small plumbing businesses (1–10 employees) — this is **not** a CRM, job
scheduler, or invoicing tool. It does one thing extremely well: turn slow,
forgotten quotes into fast, followed-up ones.

Core loop: **Create Quote → Send Quote → Track Quote → Win Job.**

---

## 1. Product architecture

```
┌───────────────┐      ┌─────────────────────┐      ┌───────────────────┐
│  Marketing    │      │  Authenticated App   │      │  Public Quote Page │
│  (app/page)   │      │  (app/dashboard/**)  │      │  (app/q/[token])   │
└───────┬───────┘      └──────────┬───────────┘      └─────────┬──────────┘
        │                         │                             │
        │            Next.js 15 App Router + Server Actions     │
        └─────────────────────────┴─────────────────────────────┘
                                   │
                 ┌─────────────────┴──────────────────┐
                 │                                     │
         ┌───────▼────────┐                   ┌────────▼────────┐
         │   Supabase      │                   │  Third-party    │
         │  Postgres + RLS │                   │  APIs           │
         │  + Auth         │                   │  - OpenAI       │
         └────────────────┘                    │  - Resend       │
                                                └─────────────────┘
                                   │
                        ┌──────────▼───────────┐
                        │  Cron worker          │
                        │  /api/cron/follow-ups │
                        │  (daily, Vercel Cron) │
                        └───────────────────────┘
```

**Request flow for the core feature (send quote → auto follow-up):**

1. Plumber fills in the quote form → clicks **Generate Quote** → OpenAI
   rewrites rough job notes into a professional summary
   (`actions/quotes.ts#generateSummaryAction`, `lib/openai.ts`).
2. Plumber clicks **Create & Send Quote** →
   `actions/quotes.ts#createQuoteAction` creates/reuses the `customers` row,
   allocates a quote number (`next_quote_number` SQL function), creates the
   `quotes` row, sends the quote email via Resend, and schedules Day 2/5/10
   follow-ups into the `follow_ups` table (`lib/follow-ups.ts`).
3. Customer opens `/q/[token]` (no login needed) → sees a clean quote page →
   taps **Accept** or **Decline** → `respond_to_quote` Postgres function
   updates the quote status and cancels any pending follow-ups.
4. A daily cron job hits `/api/cron/follow-ups` → `lib/run-follow-ups.ts`
   finds due, still-relevant follow-ups and sends them via the `email`
   channel — fully idempotent and safe to re-run.

### Design principles

- **One job, done well.** No job scheduling, invoicing, or CRM screens.
  Every screen maps to Create Quote / Send Quote / Track Quote / Win Job.
- **Mobile-first.** The dashboard has a bottom tab bar on mobile with a
  prominent "New Quote" action, because the target user is on a job site,
  not at a desk.
- **Server Actions over API routes.** Mutations (`actions/*.ts`) run as
  React Server Actions for less boilerplate and automatic CSRF protection;
  the one exception is `/api/cron/follow-ups`, which needs to be triggered
  by an external scheduler over HTTP.
- **RLS-first security.** Every table is locked to `auth.uid() = user_id`
  (directly or via a join). The public quote page never queries tables
  directly — it goes through `SECURITY DEFINER` RPC functions
  (`get_quote_by_token`, `respond_to_quote`, `record_quote_view`) that only
  expose exactly what an anonymous customer should see.

---

## 2. Database schema

Migrations live in [`supabase/migrations`](./supabase/migrations) and run in
order:

| File | Purpose |
| --- | --- |
| `0001_init.sql` | Tables, enums, triggers, `handle_new_user` (auto-creates a profile + 3 default follow-up templates on sign-up), `next_quote_number` sequence function. |
| `0002_row_level_security.sql` | Enables RLS and adds `auth.uid() = user_id` policies on every table. |
| `0003_public_quote_access.sql` | `SECURITY DEFINER` RPCs for the public quote page: `get_quote_by_token`, `record_quote_view`, `respond_to_quote`. |

### Tables

```
profiles            (extends auth.users — one per plumbing business)
  id, email, company_name, contact_name, phone,
  follow_ups_enabled, quote_number_seq, created_at, updated_at

customers
  id, user_id, customer_name, phone, email, address, created_at, updated_at

quotes
  id, user_id, customer_id, quote_number, job_description, ai_summary,
  labour_cost, material_cost, total_cost (generated), status
  (draft|sent|accepted|declined), follow_ups_enabled, public_token,
  sent_at, accepted_at, declined_at, created_at, updated_at

follow_up_templates (3 rows per user: day_offset 2, 5, 10 — editable)
  id, user_id, day_offset, subject, message, enabled

follow_ups          (created when a quote is sent)
  id, quote_id, template_id, day_offset, send_date,
  status (pending|sent|cancelled|failed), message, sent_at

activities           (timeline shown on the quote detail page)
  id, quote_id, user_id, type, description, created_at
```

`total_cost` is a Postgres generated column (`labour_cost + material_cost`),
so it can never drift from the line items.

---

## 3. File structure

```
app/
  page.tsx                     Landing page (hero, features, how it works,
                                testimonials, pricing, CTA)
  (auth)/
    login/                     Login page + client form (useActionState)
    signup/                    Signup page + client form
  auth/callback/route.ts       Supabase email-confirmation redirect handler
  dashboard/
    layout.tsx                 Protected shell (sidebar + mobile bottom nav)
    page.tsx                   Metrics dashboard (sent/accepted/pending/
                                conversion, chart, recent quotes)
    quotes/page.tsx             Quotes list with status filters
    quotes/new/                 Quote creator (form + AI generate button)
    quotes/[id]/page.tsx        Quote detail: send, follow-up toggle,
                                activity timeline, follow-up schedule
    settings/page.tsx           Business profile + follow-up template editor
  q/[token]/page.tsx            Public, no-auth shareable quote page
  api/cron/follow-ups/route.ts  Daily follow-up sender (cron entry point)

actions/                       Server Actions ("use server")
  auth.ts                      signUp, signIn, signOut
  quotes.ts                    generateSummaryAction, createQuoteAction,
                                sendDraftQuoteAction,
                                toggleQuoteFollowUpsAction, deleteQuoteAction
  settings.ts                  updateProfileAction,
                                toggleGlobalFollowUpsAction,
                                updateFollowUpTemplateAction
  public-quote.ts               recordQuoteViewAction, respondToQuoteAction

lib/
  supabase/{client,server,middleware,admin}.ts   Supabase client factories
  openai.ts                    OpenAI quote-summary generation (with
                                graceful fallback if unavailable)
  channels/                    Phase 2 notification-channel abstraction
    types.ts                   NotificationChannel interface
    email.ts                   Resend-backed implementation (MVP)
    sms.ts, whatsapp.ts        Stubs behind FEATURE_FLAGS (not implemented)
    index.ts                   Channel registry (`getChannel("email")`)
  follow-ups.ts                Day 2/5/10 scheduling + template interpolation
  run-follow-ups.ts            Shared cron logic (used by the route handler
                                and the local script)
  customers.ts                 findOrCreateCustomer (keeps customers
                                de-duplicated without a CRM UI)
  config.ts                    APP_NAME, FEATURE_FLAGS, plan limits
  utils.ts                     cn(), formatCurrency, formatDate, etc.

components/
  ui/                          shadcn/ui-style primitives (button, card,
                                dialog, select, switch, tabs, etc.)
  marketing/                   Landing page header/footer
  dashboard/                   Nav, topbar, metric cards, chart
  quotes/                      Status badge, quote detail actions, public
                                quote accept/decline UI
  settings/                    Profile form, template editor, global toggle

types/database.ts              Hand-written Supabase `Database` type
supabase/migrations/           SQL migrations (see above)
scripts/run-followups.ts       `npm run cron:followups` — manual/local runner
```

### Phase 2 architecture (prepared, not built)

`lib/config.ts` exposes `FEATURE_FLAGS` (all `false` today):

```ts
smsFollowUps, whatsappFollowUps, aiVoiceAssistant,
bookingCalendar, invoiceGeneration, paymentCollection
```

`lib/channels/*` defines a `NotificationChannel` interface so follow-up
sending logic never needs to change when a new channel ships — only:

1. Implement `lib/channels/sms.ts` / `whatsapp.ts` for real (Twilio /
   WhatsApp Business Cloud API), flip the flag in `lib/config.ts`.
2. Add a `channel` column to `follow_up_templates` (defaulting to `email`)
   so plumbers can choose per-template.
3. `lib/run-follow-ups.ts` and `actions/quotes.ts` already call
   `getChannel(id)` generically — no changes needed there.

Booking calendars, invoicing, and payment collection are intentionally out
of scope for the schema today; they would be new tables (`bookings`,
`invoices`, `payments`) referencing `quotes.id`, added as their own
migrations when built.

---

## 4. Local setup

### Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project
- An [OpenAI](https://platform.openai.com) API key
- A [Resend](https://resend.com) API key + a verified sending domain

### 4.1 Install dependencies

```bash
npm install
```

### 4.2 Configure Supabase

1. Create a new Supabase project.
2. Run the migrations in `supabase/migrations/` **in order** — either:
   - Via the Supabase CLI: `supabase link --project-ref <ref>` then
     `supabase db push`, or
   - By pasting each file's contents into the SQL Editor in the Supabase
     dashboard, in numeric order (`0001`, `0002`, `0003`).
3. In **Authentication → URL Configuration**, set the Site URL and add
   `http://localhost:3000/auth/callback` as a redirect URL (and your
   production URL once deployed).
4. Copy your Project URL, `anon` key, and `service_role` key from
   **Project Settings → API**.

### 4.3 Environment variables

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
`SUPABASE_SERVICE_ROLE_KEY`, `OPENAI_API_KEY`, `RESEND_API_KEY`,
`RESEND_FROM_EMAIL`, `NEXT_PUBLIC_APP_URL`, and `CRON_SECRET`. See
[`.env.example`](./.env.example) for details on each variable.

> The app is defensive about missing Supabase env vars in local dev — the
> marketing site, login, and signup pages will still render — but the
> dashboard and quote flows require them to be set.

### 4.4 Run the app

```bash
npm run dev
```

Visit `http://localhost:3000`.

### 4.5 Test follow-up automation locally

```bash
npm run cron:followups
```

This runs the same logic as the production cron job once, against
whatever `follow_ups` rows are currently due — useful for testing without
waiting for a real Day 2/5/10 schedule.

---

## 5. Production deployment (Vercel + Supabase)

1. **Push this repo to GitHub/GitLab** and import it into
   [Vercel](https://vercel.com/new).
2. **Set environment variables** in Vercel Project Settings → Environment
   Variables (same keys as `.env.example`), for the Production and Preview
   environments.
3. **Point `NEXT_PUBLIC_APP_URL`** at your production domain (e.g.
   `https://app.plumberquote.ai`) — this is used to build quote links and
   email links.
4. **Update Supabase Auth settings**: add
   `https://<your-domain>/auth/callback` as an allowed redirect URL, and
   set the Site URL to your production domain.
5. **Verify your sending domain in Resend** and set `RESEND_FROM_EMAIL` to
   an address on that domain (e.g. `quotes@yourdomain.com`), or emails will
   fail to send.
6. **Cron job**: `vercel.json` already schedules
   `GET /api/cron/follow-ups` daily at 08:00 UTC via Vercel Cron. If you
   don't deploy on Vercel, call that endpoint daily from any scheduler
   (cron, GitHub Actions, Supabase Edge Function schedule, etc.) with:
   ```
   Authorization: Bearer <CRON_SECRET>
   ```
7. **Deploy.** Run `npm run build` locally first to catch issues early;
   Vercel runs the same command.
8. **Smoke test**: sign up, create a quote, send it, open the public quote
   link in an incognito window, accept it, and confirm the dashboard
   metrics and activity timeline update.

---

## 6. Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + hand-rolled shadcn/ui-style components |
| Database & Auth | Supabase (Postgres, Row Level Security, Supabase Auth) |
| AI | OpenAI (`gpt-4o-mini`) for quote wording |
| Email | Resend |
| Charts | Recharts |
| Forms/validation | `useActionState` + `zod` |
| Hosting | Vercel (recommended) |

---

## 7. Roadmap (not built — see Phase 2 architecture above)

- SMS follow-ups (Twilio)
- WhatsApp follow-ups (WhatsApp Business Cloud API)
- AI voice assistant for enquiry intake
- Booking calendar
- Invoice generation
- Payment collection
