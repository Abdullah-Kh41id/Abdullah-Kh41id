import Link from "next/link";

import { PillarScores } from "@/components/app/pillar-scores";
import { QuestCard } from "@/components/quests/quest-card";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/data/session";
import {
  ensureChallengeOfTheDay,
  getExpedition,
  getMemberships,
  getProfile,
  listMomentum,
  listPosts,
  listQuests,
} from "@/lib/data/repository";
import { FIGURES } from "@/lib/domain/figures";
import { hashDay, todayISO } from "@/lib/utils";

export const metadata = { title: "Command" };

export default async function DashboardPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) return null;

  const [challenge, quests, expedition, memberships, momentum] = await Promise.all([
    ensureChallengeOfTheDay(user.id),
    listQuests(user.id, profile.currentExpeditionId ?? undefined),
    profile.currentExpeditionId
      ? getExpedition(user.id, profile.currentExpeditionId)
      : Promise.resolve(null),
    getMemberships(user.id),
    listMomentum(user.id, 8),
  ]);

  const pending = quests.filter((item) => item.status === "pending" && !item.isChallengeOfDay);
  const todayMission = pending[0] ?? challenge;
  const figure = FIGURES[hashDay(todayISO(), FIGURES.length)];
  const brotherhood = memberships[0];
  const posts = brotherhood ? (await listPosts(brotherhood.id)).slice(0, 3) : [];
  const completedToday = quests.filter(
    (item) => item.completedAt && item.completedAt.slice(0, 10) === todayISO()
  ).length;

  return (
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

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="rounded-xl border border-border bg-card p-6 lg:col-span-2">
          <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Today&apos;s mission</p>
          <h2 className="mt-2 font-display text-3xl">{todayMission.title}</h2>
          <p className="mt-2 text-sm text-muted-foreground">{todayMission.description}</p>
          <div className="mt-5">
            <QuestCard key={`${todayMission.id}-${todayMission.status}`} quest={todayMission} />
          </div>
        </section>
        <section className="rounded-xl border border-accent/30 bg-accent/5 p-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">Momentum</p>
          <p className="mt-2 font-display text-6xl text-accent">{profile.momentum}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            Earned by action, not by opening the app. Leadership and service weigh more than reading.
          </p>
          {expedition && (
            <p className="mt-6 text-sm">
              Current expedition:{" "}
              <Link href={`/expeditions/${expedition.id}`} className="text-accent hover:underline">
                {expedition.title}
              </Link>
            </p>
          )}
        </section>
      </div>

      <PillarScores mind={profile.mindScore} body={profile.bodyScore} spirit={profile.spiritScore} />

      <div className="grid gap-6 lg:grid-cols-2">
        <section>
          <div className="mb-4 flex items-end justify-between">
            <h2 className="text-2xl">Challenge of the day</h2>
            {challenge.status === "completed" && <Badge variant="success">Kept</Badge>}
          </div>
          <QuestCard key={`${challenge.id}-${challenge.status}`} quest={challenge} />
        </section>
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
        <section>
          <h2 className="mb-4 text-2xl">Recent progress</h2>
          {momentum.length === 0 ? (
            <p className="text-sm text-muted-foreground">Nothing logged yet. Momentum begins with a finished quest.</p>
          ) : (
            <ul className="space-y-3">
              {momentum.map((event) => (
                <li key={event.id} className="flex justify-between gap-4 border-b border-border/60 pb-3 text-sm">
                  <span>{event.reason}</span>
                  <span className="shrink-0 text-accent">+{event.amount}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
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
  );
}
