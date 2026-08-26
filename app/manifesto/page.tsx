import { SiteFooter } from "@/components/marketing/site-footer";
import { SiteHeader } from "@/components/marketing/site-header";
import { APP_NAME } from "@/lib/config";

export const metadata = { title: "Manifesto" };

export default function ManifestoPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader solid />
      <main className="mx-auto max-w-2xl flex-1 px-4 py-16 sm:px-6 sm:py-24">
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Manifesto</p>
        <h1 className="mt-3 text-5xl">We refuse to settle.</h1>
        <div className="mt-10 space-y-6 text-[17px] leading-relaxed text-foreground/90">
          <p>
            The greatest threat to human potential is not failure. It is stagnation. Endless scrolling.
            Comfort addiction. Weak discipline. Aimless entertainment. A life without challenge, community,
            or responsibility.
          </p>
          <p>
            {APP_NAME} is not for everyone. It is for people who feel called to more — who voluntarily choose
            growth, who believe life should be lived intentionally, who would rather be tired from the climb
            than numb from the feed.
          </p>
          <p>
            We train three pillars: Mind, Body, Spirit. We measure Momentum, not points. We run Expeditions,
            not courses. We keep Brotherhoods, not followers. We consult a Council of Wisdom not to worship
            great figures, but to extract principles and apply them before sunset.
          </p>
          <p>
            The software is merely the vehicle. The enemy is stagnation. The work is becoming the strongest,
            most useful version of yourself — and leaving a life that was worth the difficulty.
          </p>
          <p className="font-display text-2xl text-accent">This is a lifelong commitment to growth.</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
