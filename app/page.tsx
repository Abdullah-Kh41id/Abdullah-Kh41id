import Link from "next/link";

import { FadeIn } from "@/components/brand/fade-in";
import { MountainSilhouette } from "@/components/brand/mark";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { Button } from "@/components/ui/button";
import { APP_BELIEF, APP_NAME } from "@/lib/config";

const pillars = [
  {
    name: "Mind",
    skills: ["Learning", "Reading", "Writing", "Strategy", "Focus", "Critical thought"],
    line: "Develop intellect until it can be trusted with a hard problem.",
  },
  {
    name: "Body",
    skills: ["Strength", "Endurance", "Combat", "Hiking", "Recovery", "Nutrition"],
    line: "Develop a body that can carry a serious life.",
  },
  {
    name: "Spirit",
    skills: ["Faith", "Gratitude", "Service", "Integrity", "Self-control", "Responsibility"],
    line: "Develop character. Everything else is decoration without it.",
  },
];

const features = [
  {
    title: "Deep assessment",
    body: "Not a quiz. A reckoning: who you are, who you intend to become, what you are avoiding, and what you owe.",
  },
  {
    title: "Expeditions",
    body: "Missions with daily quests that privilege real-world action over consumption. The mountain is not a metaphor only.",
  },
  {
    title: "Momentum",
    body: "No XP. No coins. Growth that is earned — learning, reflection, action, leadership, building, service.",
  },
  {
    title: "Brotherhoods",
    body: "Matched by craft, ambition, and season of life. Wins, failures, and accountability in the open.",
  },
  {
    title: "AI Mentor",
    body: "Wise, calm, practical, honest. Never cheesy. Always returns you to responsibility.",
  },
  {
    title: "Council of Wisdom",
    body: "Bring a challenge. Hear how Franklin, Ibn Khaldun, Mandela, Jobs — and others — would approach it. Then act.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden grain">
          <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-8 pt-20 text-center sm:px-6 sm:pt-28">
            <FadeIn>
            <p className="text-[11px] font-medium uppercase tracking-[0.32em] text-accent">
              A movement against stagnation
            </p>
            <h1 className="mt-6 max-w-4xl text-5xl leading-[0.95] text-balance sm:text-7xl md:text-8xl">
              The greatest threat is not failure.
              <span className="mt-2 block text-muted-foreground">It is stagnation.</span>
            </h1>
            <p className="mt-8 max-w-2xl text-lg text-muted-foreground sm:text-xl">
              {APP_NAME} is an AI-powered operating system for human excellence. Mind. Body. Spirit.
              Brotherhood. The objective is not productivity. The objective is transformation.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/signup">Begin the climb</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/manifesto">Read the manifesto</Link>
              </Button>
            </div>
            <p className="mt-5 text-sm text-muted-foreground">
              For people who feel called to more. Not for everyone.
            </p>
            </FadeIn>
          </div>
          <MountainSilhouette className="relative -mb-px h-36 text-background sm:h-48" />
        </section>

        <section className="border-y border-border/60 bg-card/40 py-16 sm:py-20">
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <p className="font-display text-3xl leading-snug text-balance sm:text-4xl">
              {APP_BELIEF}
            </p>
            <p className="mt-6 text-muted-foreground">
              Most people do not fail because they lack talent. They fail because they stop growing,
              stop learning, stop challenging themselves, and stop accepting responsibility. They settle.
            </p>
          </div>
        </section>

        <section id="pillars" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <p className="text-center text-[11px] uppercase tracking-[0.28em] text-accent">The three pillars</p>
          <h2 className="mt-3 text-center text-4xl sm:text-5xl">Balance is the climb</h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-muted-foreground">
            Growth in one area must not come at the expense of all others. You are not a brain in a jar,
            a body in a gym, or a spirit without a spine.
          </p>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {pillars.map((pillar) => (
              <article key={pillar.name} className="rounded-xl border border-border/80 bg-card p-8">
                <h3 className="text-3xl">{pillar.name}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pillar.line}</p>
                <ul className="mt-6 flex flex-wrap gap-2">
                  {pillar.skills.map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-border px-3 py-1 text-xs text-stone"
                    >
                      {skill}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="bg-secondary/30 py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <p className="text-[11px] uppercase tracking-[0.28em] text-accent">The vehicle</p>
            <h2 className="mt-3 max-w-2xl text-4xl sm:text-5xl">A personal operating system, not a streak app</h2>
            <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <article key={feature.title}>
                  <h3 className="font-sans text-base font-semibold tracking-tight">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6">
          <h2 className="text-4xl sm:text-5xl">I am becoming the person I was meant to become.</h2>
          <p className="mx-auto mt-5 max-w-xl text-muted-foreground">
            Life is a mountain. Potential is the summit. {APP_NAME} exists to help you climb —
            with progress, meaning, momentum, growth, brotherhood, and purpose.
          </p>
          <Button size="lg" className="mt-10" asChild>
            <Link href="/signup">Take the assessment</Link>
          </Button>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
