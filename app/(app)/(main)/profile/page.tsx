import Link from "next/link";

import { PillarScores } from "@/components/app/pillar-scores";
import { requireUser } from "@/lib/data/session";
import { getAssessment, getExpedition, getProfile } from "@/lib/data/repository";

export const metadata = { title: "Character" };

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ welcome?: string }>;
}) {
  const { welcome } = await searchParams;
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) return null;
  const assessment = await getAssessment(user.id);
  const expedition = profile.currentExpeditionId
    ? await getExpedition(user.id, profile.currentExpeditionId)
    : null;

  return (
    <div className="space-y-10">
      {welcome && (
        <p className="rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
          The assessment is complete. This is not a costume. It is a working map. Begin today&apos;s
          mission on the{" "}
          <Link href="/dashboard" className="text-accent underline">
            command
          </Link>
          .
        </p>
      )}
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Character profile</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{profile.displayName}</h1>
        <p className="mt-2 text-xl text-accent">{profile.characterTitle}</p>
        <p className="mt-2 text-sm text-muted-foreground">
          {[profile.profession, profile.location, profile.ageRange].filter(Boolean).join(" · ")}
          {profile.faith ? ` · ${profile.faith}` : ""}
        </p>
      </header>

      <PillarScores mind={profile.mindScore} body={profile.bodyScore} spirit={profile.spiritScore} />

      <section className="max-w-3xl text-[17px] leading-relaxed text-muted-foreground">
        {profile.characterSummary}
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-2xl">Strengths</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {profile.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-2xl">Weaknesses</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm">
            {profile.weaknesses.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      </div>

      <section>
        <h2 className="text-2xl">Development priorities</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm">
          {profile.priorities.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      </section>

      {profile.growthMap && (
        <section className="grid gap-4 md:grid-cols-3">
          {(["mind", "body", "spirit"] as const).map((pillar) => (
            <article key={pillar} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-display text-2xl capitalize">{pillar}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{profile.growthMap?.[pillar]}</p>
            </article>
          ))}
        </section>
      )}

      <section className="rounded-xl border border-border bg-card p-6">
        <h2 className="text-2xl">First expedition</h2>
        {expedition ? (
          <p className="mt-2">
            <Link href={`/expeditions/${expedition.id}`} className="text-accent hover:underline">
              {expedition.title}
            </Link>
          </p>
        ) : (
          <p className="mt-2 text-sm text-muted-foreground">No expedition yet.</p>
        )}
        {profile.recommendedBrotherhoodSlug && (
          <p className="mt-3 text-sm">
            Recommended brotherhood:{" "}
            <Link
              href={`/brotherhoods/${profile.recommendedBrotherhoodSlug}`}
              className="text-accent hover:underline"
            >
              {profile.recommendedBrotherhoodSlug}
            </Link>
          </p>
        )}
        {assessment && (
          <p className="mt-4 text-xs text-muted-foreground">
            Assessment sealed {new Date(assessment.createdAt).toLocaleDateString()}
          </p>
        )}
      </section>
    </div>
  );
}
