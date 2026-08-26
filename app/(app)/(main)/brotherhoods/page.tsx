import Link from "next/link";

import { Covenant } from "@/components/brotherhoods/covenant";
import { JoinButton } from "@/components/brotherhoods/join-button";
import { Pulse } from "@/components/brotherhoods/post-card";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/data/session";
import { getMemberships, getProfile, listBrotherhoods, listPosts, memberCount } from "@/lib/data/repository";
import { countByKind, POST_KIND_META } from "@/lib/domain/brotherhoods";
import { formatRelative } from "@/lib/utils";

export const metadata = { title: "Brotherhoods" };

export default async function BrotherhoodsPage() {
  const user = await requireUser();
  const [all, mine, profile] = await Promise.all([
    listBrotherhoods(),
    getMemberships(user.id),
    getProfile(user.id),
  ]);
  const mineIds = new Set(mine.map((item) => item.id));
  const recommended = profile?.recommendedBrotherhoodSlug ?? null;

  const extras = await Promise.all(
    all.map(async (item) => {
      const [count, posts] = await Promise.all([memberCount(item.id), listPosts(item.id)]);
      return { id: item.id, count, posts, pulse: countByKind(posts) };
    })
  );
  const extraMap = Object.fromEntries(extras.map((item) => [item.id, item]));

  const yours = all.filter((item) => mineIds.has(item.id));
  const rest = all.filter((item) => !mineIds.has(item.id));

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Brotherhoods</p>
        <h1 className="mt-2 text-4xl">Do not climb alone</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Share wins without theatre. Share failures without collapse. Run challenges. Keep each other
          honest. Isolation is a luxury stagnation cannot afford.
        </p>
      </header>

      <Covenant />

      {yours.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl">Your camps</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {yours.map((item) => (
              <BrotherhoodCard
                key={item.id}
                item={item}
                extra={extraMap[item.id]}
                joined
                recommended={recommended === item.slug}
              />
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl">{yours.length > 0 ? "The trail" : "Choose a camp"}</h2>
        {rest.length === 0 && yours.length > 0 ? (
          <p className="text-sm text-muted-foreground">You are on every trail. Speak where the work is.</p>
        ) : (
          <ul className="grid gap-4 md:grid-cols-2">
            {(rest.length ? rest : all).map((item) => (
              <BrotherhoodCard
                key={item.id}
                item={item}
                extra={extraMap[item.id]}
                joined={mineIds.has(item.id)}
                recommended={recommended === item.slug}
              />
            ))}
          </ul>
        )}
      </section>

      <p className="text-xs text-muted-foreground">
        {POST_KIND_META.win.plural}, {POST_KIND_META.failure.plural.toLowerCase()},{" "}
        {POST_KIND_META.challenge.plural.toLowerCase()}, {POST_KIND_META.support.plural.toLowerCase()} — the
        four ways a brotherhood stays real.
      </p>
    </div>
  );
}

function BrotherhoodCard({
  item,
  extra,
  joined,
  recommended,
}: {
  item: { id: string; slug: string; name: string; description: string; focus: string };
  extra?: { count: number; posts: { authorName: string; kind: keyof typeof POST_KIND_META; content: string; createdAt: string }[]; pulse: ReturnType<typeof countByKind> };
  joined: boolean;
  recommended: boolean;
}) {
  const latest = extra?.posts[0];
  return (
    <li
      className={`flex flex-col rounded-xl border bg-card p-6 ${
        recommended ? "border-accent/50" : "border-border"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <h2 className="font-display text-3xl">{item.name}</h2>
        <span className="text-xs text-muted-foreground">{extra?.count ?? 0} on the trail</span>
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        {joined && <Badge variant="secondary">Joined</Badge>}
        {recommended && <Badge variant="outline">Matched to you</Badge>}
      </div>
      <p className="mt-3 flex-1 text-sm text-muted-foreground">{item.description}</p>
      <p className="mt-3 text-sm">{item.focus}</p>
      {extra && <div className="mt-3"><Pulse counts={extra.pulse} /></div>}
      {latest && (
        <p className="mt-3 line-clamp-2 text-sm text-muted-foreground">
          <span className="text-foreground">{latest.authorName}</span>
          {" · "}
          {POST_KIND_META[latest.kind].label.toLowerCase()}
          {" · "}
          {formatRelative(latest.createdAt)}
          {" — "}
          {latest.content}
        </p>
      )}
      <div className="mt-5 flex items-center gap-3">
        <Link href={`/brotherhoods/${item.slug}`} className="text-sm text-accent hover:underline">
          Enter
        </Link>
        {!joined && <JoinButton slug={item.slug} />}
      </div>
    </li>
  );
}
