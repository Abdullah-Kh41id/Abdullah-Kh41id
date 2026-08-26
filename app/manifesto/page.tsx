import type { Metadata } from "next";

import { Eyebrow } from "@/components/brand/eyebrow";
import { Ridge } from "@/components/brand/mark";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { APP_BELIEF, APP_CREED, APP_NAME } from "@/lib/config";

export const metadata: Metadata = {
  title: "Manifesto",
  description: `${APP_BELIEF} ${APP_NAME} is a lifelong commitment to growth — mind, body, and spirit.`,
  openGraph: {
    title: `Manifesto — ${APP_NAME}`,
    description: APP_BELIEF,
  },
};

export default function ManifestoPage() {
  return (
    <MarketingShell solid>
      <article className="mx-auto max-w-[40rem] px-4 py-16 sm:px-6 sm:py-24">
        <Eyebrow>Manifesto</Eyebrow>
        <h1 className="mt-4 text-5xl leading-[0.95] text-balance sm:text-6xl">We refuse to settle.</h1>
        <p className="mt-6 font-display text-2xl leading-snug text-accent">{APP_BELIEF}</p>
        <Ridge className="mt-10 w-16" />

        <div className="mt-12 space-y-12 text-[17.5px] leading-[1.8] text-foreground/90">
          <section>
            <p className="text-[11px] uppercase tracking-[0.28em] text-stone">01 — The threat</p>
            <p className="mt-4">
              The greatest threat to human potential is not failure. It is stagnation. Endless
              scrolling. Comfort addiction. Weak discipline. Aimless entertainment. A life without
              challenge, community, or responsibility.
            </p>
            <p className="mt-5">
              Most people do not fail because they lack talent. They fail because they stop growing,
              stop learning, stop challenging themselves, and stop accepting responsibility. They
              settle. {APP_NAME} exists to fight that settling.
            </p>
          </section>

          <section>
            <p className="text-[11px] uppercase tracking-[0.28em] text-stone">02 — Who this is for</p>
            <p className="mt-4">
              {APP_NAME} is not for everyone. It is for people who feel called to more — who
              voluntarily choose growth, who believe life should be lived intentionally, who would
              rather be tired from the climb than numb from the feed.
            </p>
            <p className="mt-5">
              People who want challenge. People who refuse mediocrity. People who would rather become
              useful than remain comfortable. If you are looking for a dopamine toy, a coin economy,
              or a costume of toughness, this is the wrong mountain.
            </p>
          </section>

          <section>
            <p className="text-[11px] uppercase tracking-[0.28em] text-stone">03 — The three pillars</p>
            <p className="mt-4">
              We train three pillars: Mind, Body, Spirit. Intellect that can be trusted with a hard
              problem. A body that can carry a serious life. Character, without which everything else
              is decoration.
            </p>
            <p className="mt-5">
              Growth in one area must not come at the expense of all others. You are not a brain in a
              jar, a body in a gym, or a spirit without a spine. Balance is the climb.
            </p>
          </section>

          <section>
            <p className="text-[11px] uppercase tracking-[0.28em] text-stone">04 — The vehicle</p>
            <p className="mt-4">
              We measure Momentum, not points. We run Expeditions, not courses. We keep Brotherhoods,
              not followers. We consult a Council of Wisdom not to worship great figures, but to
              extract principles and apply them before sunset.
            </p>
            <p className="mt-5">
              Quests privilege real-world action over consumption. Talk to the customer. Complete the
              difficult session. Have the conversation. Build the thing. Serve someone who cannot
              repay you. The mountain is not a metaphor only.
            </p>
          </section>

          <section>
            <p className="text-[11px] uppercase tracking-[0.28em] text-stone">05 — The standard</p>
            <p className="mt-4">
              The mentor is not a chatbot. It is a standard: wise, calm, practical, honest,
              action-oriented. It will not flatter you. It will return you to responsibility.
            </p>
            <p className="mt-5">
              Every feature must answer one question: does this help somebody become less stagnant
              and more capable? If the answer is no, it does not belong here.
            </p>
          </section>

          <section>
            <p className="text-[11px] uppercase tracking-[0.28em] text-stone">06 — The work</p>
            <p className="mt-4">
              The software is merely the vehicle. The enemy is stagnation. The work is becoming the
              strongest, most useful version of yourself — and leaving a life that was worth the
              difficulty.
            </p>
            <p className="mt-8 font-display text-3xl leading-snug text-accent">{APP_CREED}</p>
            <p className="mt-6 font-display text-2xl text-foreground">
              This is a lifelong commitment to growth.
            </p>
          </section>
        </div>
      </article>
    </MarketingShell>
  );
}
