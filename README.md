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
| `0004_billing.sql` | Adds Stripe subscription tracking to `profiles` (`plan`, `subscription_status`, `stripe_customer_id`, `stripe_subscription_id`, `trial_ends_at`, `current_period_end`) and locks those columns down to the service role via column-level `GRANT`s, so a signed-in user can never set their own plan from the client SDK. |

### Tables

```
profiles            (extends auth.users — one per plumbing business)
  id, email, company_name, contact_name, phone,
  follow_ups_enabled, quote_number_seq,
  plan (trial|solo|team|pro), subscription_status
  (trialing|active|past_due|canceled|incomplete),
  stripe_customer_id, stripe_subscription_id,
  trial_ends_at, current_period_end, created_at, updated_at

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
    settings/page.tsx           Business profile + billing + follow-up
                                template editor
  q/[token]/page.tsx            Public, no-auth shareable quote page
  (legal)/terms, (legal)/privacy  Placeholder legal pages (replace before
                                launch — see "Legal" below)
  api/cron/follow-ups/route.ts  Daily follow-up sender (cron entry point)
  api/webhooks/stripe/route.ts  Stripe webhook (keeps plan/subscription
                                status in sync)

actions/                       Server Actions ("use server")
  auth.ts                      signUp, signIn, signOut
  quotes.ts                    generateSummaryAction, createQuoteAction,
                                sendDraftQuoteAction,
                                toggleQuoteFollowUpsAction, deleteQuoteAction
  settings.ts                  updateProfileAction,
                                toggleGlobalFollowUpsAction,
                                updateFollowUpTemplateAction
  public-quote.ts               recordQuoteViewAction, respondToQuoteAction
  billing.ts                    createCheckoutSessionAction,
                                createBillingPortalSessionAction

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
  billing.ts                    Plan definitions, trial countdown,
                                hasActiveAccess() gating helper
  stripe.ts                    Server-only Stripe client factory
  config.ts                    APP_NAME, FEATURE_FLAGS
  utils.ts                     cn(), formatCurrency, formatDate, etc.

components/
  ui/                          shadcn/ui-style primitives (button, card,
                                dialog, select, switch, tabs, etc.)
  marketing/                   Landing page header/footer
  dashboard/                   Nav, topbar, metric cards, chart, trial banner
  quotes/                      Status badge, quote detail actions, public
                                quote accept/decline UI
  settings/                    Profile form, billing section, template
                                editor, global toggle

types/database.ts              Hand-written Supabase `Database` type
supabase/migrations/           SQL migrations (see above)
scripts/run-followups.ts       `npm run cron:followups` — manual/local runner
```

### Phase 2 architecture (prepared, not built)

`lib/config.ts` exposes `FEATURE_FLAGS`:

```ts
smsFollowUps, whatsappFollowUps, aiVoiceAssistant,
bookingCalendar, invoiceGeneration, paymentCollection // ← now true, see below
```

`paymentCollection` is the one Phase 2 flag that's already implemented —
subscription billing via Stripe (checkout, billing portal, webhooks, trial
gating) is described in full in **§6 Monetization & going live** below. The
rest remain unbuilt stubs:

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
- A [Stripe](https://stripe.com) account (test mode is fine for local dev)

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
     dashboard, in numeric order (`0001` through `0004`).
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
`RESEND_FROM_EMAIL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`,
`STRIPE_PRICE_ID_SOLO`, `STRIPE_PRICE_ID_TEAM`, `NEXT_PUBLIC_APP_URL`, and
`CRON_SECRET`. See [`.env.example`](./.env.example) for details on each
variable, and **§6 Monetization & going live** for how to create the
Stripe Products/Prices and webhook.

> The app is defensive about missing Supabase env vars in local dev — the
> marketing site, login, and signup pages will still render — but the
> dashboard and quote flows require them to be set. Billing UI degrades
> gracefully too: if Stripe env vars aren't set, upgrade/manage-billing
> buttons show a friendly error instead of crashing.

To test the Stripe webhook locally, use the
[Stripe CLI](https://docs.stripe.com/stripe-cli):

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

It prints a `whsec_...` value — put that in `STRIPE_WEBHOOK_SECRET` for
local testing.

### 4.3.1 Sign-in error: `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`

This is **not** a random Next.js bug — it means some `fetch()` expected
JSON from the Auth API (or from a Server Action) and got an HTML page
instead. The two causes this codebase now guards against:

1. **`NEXT_PUBLIC_SUPABASE_URL` is set to your Vercel/app domain**
   (confused with `NEXT_PUBLIC_APP_URL`). The Auth client then POSTs to
   `https://your-app.vercel.app/auth/v1/token`, Next.js returns the HTML
   document (`<!DOCTYPE html>...`), and the browser tries to parse it as
   JSON. Fix: set `NEXT_PUBLIC_SUPABASE_URL` to
   `https://<project-ref>.supabase.co` from Supabase → Project Settings →
   API. `NEXT_PUBLIC_APP_URL` is only for quote links and Stripe redirects.
2. **Server Action `redirect()` after login/signup.** The login form uses
   `useActionState`, which submits via `fetch()`. Calling `redirect()`
   from that action made the browser follow a 303 to `/dashboard` (HTML)
   and JSON.parse it. Login/signup now return `{ success: true }` and the
   client does a full `window.location` navigation instead.

Also confirm: `/auth/callback` is allow-listed in middleware (email
confirm links used to be redirected to `/login`, dropping the `code`
query param). If "Confirm email" is enabled in Supabase, signup will
show "Check your email" rather than jumping to the dashboard.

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

## 6. Monetization & going live checklist

This is the practical answer to "how do I ship this so I can start
selling it?" — everything beyond the deployment steps above that's
specifically required to safely charge real customers.

### 6.1 Set up Stripe

1. Create a [Stripe](https://dashboard.stripe.com/register) account and
   finish their business/bank-details onboarding (required before you can
   accept live payments).
2. In **Stripe Dashboard → Product catalog**, create two recurring
   Products with monthly Prices, matching the landing page:
   - **Solo** — £29/month (or your currency/price)
   - **Growing Team** — £59/month
   - Leave **Pro** off Stripe — it's "Contact sales" and stays a manual,
     invoiced deal for now (see the `mailto:` link on the pricing page).
3. Copy each Price's ID (`price_...`) into `STRIPE_PRICE_ID_SOLO` and
   `STRIPE_PRICE_ID_TEAM`.
4. In **Developers → API keys**, copy your secret key into
   `STRIPE_SECRET_KEY`. Use a **test mode** key first — do not go live
   until you've completed a full test purchase (see §6.4).
5. In **Developers → Webhooks**, add an endpoint at
   `https://<your-domain>/api/webhooks/stripe`, subscribed to at least:
   - `checkout.session.completed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`

   Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
6. How billing works once this is set up: every new account gets a
   14-day trial (`profiles.trial_ends_at`, no card required — matches the
   landing page copy). From **Settings → Billing** they can upgrade
   (Stripe Checkout) or manage their subscription (Stripe Billing Portal).
   `lib/billing.ts#hasActiveAccess()` gates quote creation/sending once a
   trial expires without a paid plan — enforced server-side in
   `actions/quotes.ts`, not just hidden in the UI.

### 6.2 Legal (do this before taking real payments)

- **Replace `app/(legal)/terms/page.tsx` and `app/(legal)/privacy/page.tsx`.**
  They currently contain clearly-labelled placeholder copy — get real
  Terms of Service and a Privacy Policy reviewed by a lawyer for your
  jurisdiction before you accept paying customers. Stripe also requires a
  working Terms/Privacy link on your site as part of account activation.
- Register a business entity if you don't already have one — this
  affects how you can legally invoice and hold customer funds.
- Update the placeholder `support@example.com` / `privacy@example.com` /
  `sales@example.com` addresses in the legal pages and pricing CTA to
  real addresses you monitor.

### 6.3 Domain & email deliverability

- Point a custom domain (e.g. `app.yourbusiness.com`) at your Vercel
  deployment, and set `NEXT_PUBLIC_APP_URL` to it — this is what shows up
  in quote links and follow-up emails your customers' customers see.
- Verify that domain (or a subdomain like `mail.yourbusiness.com`) in
  Resend and point `RESEND_FROM_EMAIL` at it. Sending from an unverified
  domain will fail or land in spam — this directly breaks the core
  follow-up feature, so don't skip it.
- Add SPF/DKIM DNS records as instructed by Resend to keep deliverability
  high; plumbers' customers need to actually receive these emails.

### 6.4 Go from test mode to actually selling

1. With Stripe in **test mode**, do a full dry run: sign up → let the
   trial banner show → upgrade from Settings using a
   [Stripe test card](https://docs.stripe.com/testing) → confirm the
   webhook flips `profiles.plan`/`subscription_status` → confirm "Manage
   billing" opens the real Stripe portal → cancel and confirm access is
   revoked appropriately.
2. Swap `STRIPE_SECRET_KEY` for your **live** secret key, recreate the
   webhook endpoint in live mode (test and live webhooks are separate),
   and update `STRIPE_WEBHOOK_SECRET` / the live Price IDs.
3. Update the placeholder testimonials on the landing page with real
   customer quotes as soon as you have them — placeholder testimonials
   are clearly labelled as such in the source.
4. Turn on basic monitoring: Vercel's built-in analytics/logs, Supabase's
   dashboard for DB health, and Resend's dashboard for email delivery
   rates — these are your earliest signals that follow-ups (the core
   value prop) are actually being delivered.
5. Ship it, send the link to your first few plumbers, and watch the
   `/dashboard` conversion-rate metric — that number is the whole pitch.

---

## 7. Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript |
| Styling | Tailwind CSS v4 + hand-rolled shadcn/ui-style components |
| Database & Auth | Supabase (Postgres, Row Level Security, Supabase Auth) |
| AI | OpenAI (`gpt-4o-mini`) for quote wording |
| Email | Resend |
| Billing | Stripe (Checkout + Billing Portal + webhooks) |
| Charts | Recharts |
| Forms/validation | `useActionState` + `zod` |
| Hosting | Vercel (recommended) |

---

## 8. Roadmap (not built — see Phase 2 architecture above)

- SMS follow-ups (Twilio)
- WhatsApp follow-ups (WhatsApp Business Cloud API)
- AI voice assistant for enquiry intake
- Booking calendar
- Invoice generation
