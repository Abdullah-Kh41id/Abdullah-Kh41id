import Link from "next/link";

import { CompassRose, MountainSilhouette, Ridge } from "@/components/brand/mark";
import { Eyebrow } from "@/components/brand/eyebrow";
import { FadeIn, Reveal } from "@/components/brand/fade-in";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { SectionHeading } from "@/components/marketing/section-heading";
import { Button } from "@/components/ui/button";
import { ENEMY_SIGNS, JOURNEY, PILLARS, VEHICLE } from "@/lib/brand";
import { APP_BELIEF, APP_CREED, APP_NAME } from "@/lib/config";

export default function LandingPage() {
  return (
    <MarketingShell>
      <section className="relative overflow-hidden grain">
        <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-6 pt-20 text-center sm:px-6 sm:pt-28">
          <FadeIn>
            <CompassRose className="mx-auto mb-8 size-16 opacity-90" />
            <Eyebrow>A movement against stagnation</Eyebrow>
            <h1 className="mt-6 max-w-4xl text-5xl leading-[0.95] text-balance sm:text-7xl md:text-[5.25rem]">
              The greatest threat is not failure.
              <span className="mt-3 block text-muted-foreground">It is stagnation.</span>
            </h1>
            <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
              {APP_NAME} is an AI-powered operating system for human excellence. Mind. Body.
              Spirit. Brotherhood. The objective is not productivity. The objective is
              transformation.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" asChild>
                <Link href="/signup">Begin the climb</Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-border bg-transparent hover:bg-secondary hover:text-foreground"
                asChild
              >
                <Link href="/manifesto">Read the manifesto</Link>
              </Button>
            </div>
            <p className="mt-6 text-sm text-stone">For people who feel called to more. Not for everyone.</p>
          </FadeIn>
        </div>
        <MountainSilhouette className="relative -mb-px h-36 text-background sm:h-48" />
      </section>

      <section className="border-y border-border/50 bg-card/35 py-16 sm:py-20">
        <Reveal>
          <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
            <p className="font-display text-3xl leading-snug text-balance sm:text-4xl">{APP_BELIEF}</p>
            <Ridge className="mx-auto mt-8 w-24" />
            <p className="mt-8 text-[17px] leading-relaxed text-muted-foreground">
              Most people do not fail because they lack talent. They fail because they stop
              growing, stop learning, stop challenging themselves, and stop accepting
              responsibility. They settle.
            </p>
          </div>
        </Reveal>
      </section>

      <section id="enemy" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="grid items-start gap-12 md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
          <Reveal>
            <SectionHeading
              align="left"
              kicker="Field note"
              title="The enemy has a name."
              lede="Stagnation is not rest. It is the slow surrender of a life that could have been lived on purpose."
            />
          </Reveal>
          <Reveal delay={0.08}>
            <ol className="divide-y divide-border/60 border-y border-border/60">
              {ENEMY_SIGNS.map((sign, index) => (
                <li key={sign} className="flex items-baseline gap-5 py-3.5">
                  <span className="w-8 shrink-0 font-display text-sm text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[15px] text-foreground/90">{sign}</span>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      <section id="pillars" className="bg-secondary/25 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              kicker="The three pillars"
              title="Balance is the climb"
              lede="Growth in one area must not come at the expense of all others. You are not a brain in a jar, a body in a gym, or a spirit without a spine."
            />
          </Reveal>
          <div className="mt-14 grid gap-6 md:grid-cols-3">
            {PILLARS.map((pillar, i) => (
              <Reveal key={pillar.name} delay={i * 0.07}>
                <article className="flex h-full flex-col rounded-xl border border-border/70 bg-card p-8">
                  <p className="text-[11px] uppercase tracking-[0.28em] text-stone">{pillar.kicker}</p>
                  <h3 className="mt-2 text-3xl">{pillar.name}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{pillar.line}</p>
                  <ul className="mt-8 flex flex-wrap gap-2">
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
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-24">
        <Reveal>
          <SectionHeading
            kicker="The expedition"
            title="Life is a mountain. Potential is the summit."
            lede={`${APP_NAME} exists to help you climb — with progress, meaning, momentum, growth, brotherhood, and purpose.`}
          />
        </Reveal>
        <ol className="mt-14 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {JOURNEY.map((step, i) => (
            <Reveal key={step.n} delay={i * 0.06}>
              <li>
                <p className="font-display text-2xl text-accent">{step.n}</p>
                <h3 className="mt-2 font-sans text-base font-semibold tracking-tight">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="border-y border-border/50 bg-card/30 py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <Reveal>
            <SectionHeading
              align="left"
              kicker="The vehicle"
              title="A personal operating system, not a streak app"
            />
          </Reveal>
          <div className="mt-14 grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {VEHICLE.map((feature, i) => (
              <Reveal key={feature.title} delay={i * 0.04}>
                <article>
                  <h3 className="font-sans text-base font-semibold tracking-tight">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{feature.body}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 sm:py-28">
        <Reveal>
          <Eyebrow>The creed</Eyebrow>
          <h2 className="mt-4 text-4xl text-balance sm:text-5xl">{APP_CREED}</h2>
          <Ridge className="mx-auto mt-8 w-24" />
          <p className="mx-auto mt-8 max-w-xl text-muted-foreground">
            The software is merely the vehicle. The enemy is stagnation. The work is becoming
            the strongest, most useful version of yourself — and leaving a life that was worth
            the difficulty.
          </p>
          <Button size="lg" className="mt-10" asChild>
            <Link href="/signup">Take the assessment</Link>
          </Button>
        </Reveal>
      </section>
    </MarketingShell>
  );
}
