import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  FileText,
  MessageSquareText,
  Send,
  Sparkles,
  TrendingUp,
  Zap,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";

const features = [
  {
    icon: Zap,
    title: "60-second AI quotes",
    description:
      "Type a few rough notes and let AI turn them into a polished, professional quote your customer can trust.",
  },
  {
    icon: Send,
    title: "Send from anywhere",
    description:
      "Send a shareable quote link by email straight from the job site — no printer, no paperwork, no delay.",
  },
  {
    icon: Clock,
    title: "Automatic follow-up",
    description:
      "Every quote gets a Day 2, Day 5 and Day 10 follow-up automatically, so no enquiry ever goes cold.",
  },
  {
    icon: CheckCircle2,
    title: "One-tap accept/decline",
    description:
      "Customers accept or decline with one tap from their phone — you get notified the moment they respond.",
  },
  {
    icon: TrendingUp,
    title: "Know your numbers",
    description:
      "See quotes sent, accepted and your conversion rate at a glance, so you know exactly how the business is doing.",
  },
  {
    icon: MessageSquareText,
    title: "Your words, your tone",
    description:
      "Edit the follow-up templates any time — turn them on or off per quote whenever you want.",
  },
];

const steps = [
  {
    step: "1",
    title: "Create the quote",
    description:
      "Add the customer's details and a quick job description. AI writes the professional summary for you.",
  },
  {
    step: "2",
    title: "Send in one tap",
    description:
      "Your customer gets a clean, branded quote link by email — no app or account needed on their end.",
  },
  {
    step: "3",
    title: "We follow up for you",
    description:
      "If they don't reply, we automatically chase on Day 2, 5 and 10 until they accept or decline.",
  },
  {
    step: "4",
    title: "Win the job",
    description:
      "Get notified instantly when a customer accepts, so you can get it booked in and keep the work coming.",
  },
];

const testimonials = [
  {
    quote:
      "I used to lose jobs because I'd forget to chase people up. Now it happens automatically and I'm winning quotes I would have written off.",
    name: "Plumbing business owner",
    role: "Solo tradesperson — placeholder testimonial",
  },
  {
    quote:
      "Quoting from the van takes me under a minute now. The AI wording sounds more professional than what I used to type myself.",
    name: "Small plumbing company",
    role: "3-person team — placeholder testimonial",
  },
  {
    quote:
      "The follow-ups alone paid for the subscription in the first week. Customers just needed a nudge and now we send it for them.",
    name: "Plumbing & heating engineer",
    role: "1-10 employees — placeholder testimonial",
  },
];

const pricingPlans = [
  {
    name: "Solo",
    price: "£29",
    period: "/month",
    description: "For solo plumbers just getting started with faster quoting.",
    features: [
      "Unlimited quotes",
      "AI quote wording",
      "Automatic Day 2/5/10 follow-ups",
      "Shareable quote pages",
      "Email support",
    ],
    cta: "Start free trial",
    ctaHref: "/signup",
    highlighted: false,
  },
  {
    name: "Growing Team",
    price: "£59",
    period: "/month",
    description: "For small plumbing businesses with a few jobs on the go.",
    features: [
      "Everything in Solo",
      "Up to 10 team members",
      "Editable follow-up templates",
      "Conversion analytics dashboard",
      "Priority support",
    ],
    cta: "Start free trial",
    ctaHref: "/signup",
    highlighted: true,
  },
  {
    name: "Pro",
    price: "Let's talk",
    period: "",
    description: "For established plumbing companies who want it all.",
    features: [
      "Everything in Growing Team",
      "SMS & WhatsApp follow-ups (coming soon)",
      "Booking calendar (coming soon)",
      "Invoicing & payments (coming soon)",
      "Dedicated onboarding",
    ],
    cta: "Contact sales",
    ctaHref: "mailto:sales@example.com?subject=PlumberQuote%20AI%20Pro%20plan",
    highlighted: false,
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top,theme(colors.accent)_0%,transparent_55%)] opacity-70" />
          <div className="mx-auto flex max-w-6xl flex-col items-center gap-8 px-4 py-20 text-center sm:px-6 sm:py-28">
            <Badge variant="secondary" className="gap-1.5 px-3 py-1">
              <Sparkles className="size-3.5" />
              Built exclusively for plumbers
            </Badge>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
              Win More Plumbing Jobs.
            </h1>
            <p className="max-w-2xl text-lg text-muted-foreground sm:text-xl">
              Create professional quotes in 60 seconds and automatically follow
              up until customers respond.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/signup">Start winning more jobs — it&apos;s free</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="#how-it-works">See how it works</Link>
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              No credit card required &middot; Set up in under 2 minutes
            </p>
          </div>
        </section>

        {/* Features */}
        <section id="features" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Everything you need. Nothing you don&apos;t.
            </h2>
            <p className="mt-4 text-muted-foreground">
              No job scheduling. No invoicing modules. No CRM to learn. Just
              faster quotes and follow-ups that never get forgotten.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="border-border/60">
                <CardContent className="flex flex-col gap-3">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <feature.icon className="size-5" />
                  </span>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="bg-secondary/40 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                How It Works
              </h2>
              <p className="mt-4 text-muted-foreground">
                Four simple steps from enquiry to won job.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((step) => (
                <div key={step.step} className="relative flex flex-col gap-3">
                  <span className="flex size-10 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground">
                    {step.step}
                  </span>
                  <h3 className="font-semibold">{step.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Trusted by busy plumbers
            </h2>
            <p className="mt-4 text-muted-foreground">
              Illustrative feedback — swap these for real customer quotes as
              you onboard your first plumbers.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testimonials.map((testimonial) => (
              <Card key={testimonial.name} className="border-border/60">
                <CardContent className="flex h-full flex-col justify-between gap-4">
                  <p className="text-sm leading-relaxed text-foreground/90">
                    &ldquo;{testimonial.quote}&rdquo;
                  </p>
                  <div>
                    <p className="text-sm font-semibold">{testimonial.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {testimonial.role}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="bg-secondary/40 py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Simple pricing for busy plumbers
              </h2>
              <p className="mt-4 text-muted-foreground">
                Every plan includes unlimited quotes and automatic follow-up.
                Cancel any time.
              </p>
            </div>
            <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {pricingPlans.map((plan) => (
                <Card
                  key={plan.name}
                  className={
                    plan.highlighted
                      ? "border-primary shadow-lg ring-1 ring-primary"
                      : "border-border/60"
                  }
                >
                  <CardContent className="flex h-full flex-col gap-6">
                    <div>
                      {plan.highlighted && (
                        <Badge className="mb-3">Most popular</Badge>
                      )}
                      <h3 className="text-lg font-semibold">{plan.name}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {plan.description}
                      </p>
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold tracking-tight">
                        {plan.price}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {plan.period}
                      </span>
                    </div>
                    <ul className="flex flex-1 flex-col gap-2.5 text-sm">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-2">
                          <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                    <Button
                      className="w-full"
                      variant={plan.highlighted ? "default" : "outline"}
                      asChild
                    >
                      <Link href={plan.ctaHref}>{plan.cta}</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <Card className="overflow-hidden border-none bg-primary text-primary-foreground">
            <CardContent className="flex flex-col items-center gap-6 py-12 text-center">
              <FileText className="size-10" />
              <h2 className="max-w-xl text-3xl font-bold tracking-tight sm:text-4xl">
                Stop losing jobs to slow quotes.
              </h2>
              <p className="max-w-xl text-primary-foreground/90">
                Create your first quote in the next 60 seconds — no credit
                card required.
              </p>
              <Button size="lg" variant="secondary" asChild>
                <Link href="/signup">Get started for free</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
