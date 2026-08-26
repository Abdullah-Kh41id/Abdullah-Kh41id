import Link from "next/link";

import { CommandChallenge, CommandHero, CommandLiveProvider, CommandRecent } from "@/components/command/command-live";
import { PillarScores } from "@/components/app/pillar-scores";
import { requireUser } from "@/lib/data/session";
import {
  getCommandBoard,
  getExpedition,
  getMemberships,
  getProfile,
  listMomentum,
  listPosts,
} from "@/lib/data/repository";
import { FIGURES } from "@/lib/domain/figures";
import { hashDay, todayISO } from "@/lib/utils";

export const metadata = { title: "Command" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) return null;

  const [board, expedition, memberships, momentum] = await Promise.all([
    getCommandBoard(user.id, profile.currentExpeditionId),
    profile.currentExpeditionId
      ? getExpedition(user.id, profile.currentExpeditionId)
      : Promise.resolve(null),
    getMemberships(user.id),
    listMomentum(user.id, 8),
  ]);

  const { challenge, quests, todayMission } = board;
  const figure = FIGURES[hashDay(todayISO(), FIGURES.length)];
  const brotherhood = memberships[0];
  const posts = brotherhood ? (await listPosts(brotherhood.id)).slice(0, 3) : [];
  const completedToday = quests.filter(
    (item) => item.completedAt && item.completedAt.slice(0, 10) === todayISO()
  ).length;

  return (
    <CommandLiveProvider
      todayMission={todayMission}
      challenge={challenge}
      momentum={profile.momentum}
      recent={momentum}
    >
      <div className="space-y-10">
        <header>
          <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Command</p>
          <h1 className="mt-2 text-4xl sm:text-5xl">
            {profile.displayName}, the trail does not wait.
          </h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            {profile.characterTitle ?? "Climber"} · Streak {profile.streakDays}{" "}
            {profile.streakDays === 1 ? "day" : "days"} · {completedToday} completed today
          </p>
        </header>

        <CommandHero
          expedition={expedition ? { id: expedition.id, title: expedition.title } : null}
        />

        <PillarScores mind={profile.mindScore} body={profile.bodyScore} spirit={profile.spiritScore} />

        <div className="grid gap-6 lg:grid-cols-2">
          <CommandChallenge />
          <section className="rounded-xl border border-border bg-card p-6">
            <h2 className="text-2xl">Growth insight</h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              {profile.priorities[0] ??
                "Complete the work in front of you. Insight without a next action is another form of delay."}
            </p>
            <p className="mt-4 text-sm">
              Recommended reading:{" "}
              <Link href={`/figures/${figure.slug}`} className="text-accent hover:underline">
                {figure.name}
              </Link>{" "}
              — {figure.epithet}.
            </p>
          </section>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <CommandRecent />
          <section>
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-2xl">Brotherhood</h2>
              <Link href="/brotherhoods" className="text-sm text-accent hover:underline">
                Open
              </Link>
            </div>
            {posts.length === 0 ? (
              <p className="text-sm text-muted-foreground">Join a brotherhood and speak. Isolation is a form of stagnation.</p>
            ) : (
              <ul className="space-y-4">
                {posts.map((post) => (
                  <li key={post.id} className="rounded-xl border border-border bg-card p-4">
                    <p className="text-xs uppercase tracking-wider text-muted-foreground">
                      {post.authorName} · {post.kind}
                    </p>
                    <p className="mt-2 text-sm leading-relaxed">{post.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </CommandLiveProvider>
  );
}
