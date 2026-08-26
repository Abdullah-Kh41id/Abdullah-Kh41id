import Link from "next/link";
import { notFound } from "next/navigation";

import { Covenant } from "@/components/brotherhoods/covenant";
import { JoinButton } from "@/components/brotherhoods/join-button";
import { KindFilter } from "@/components/brotherhoods/kind-filter";
import { PostCard } from "@/components/brotherhoods/post-card";
import { PostForm } from "@/components/brotherhoods/post-form";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/data/session";
import { getBrotherhood, isMember, listPosts, memberCount } from "@/lib/data/repository";
import {
  countByKind,
  getBrotherhoodDefinition,
  getOpenTrail,
  parsePostKind,
  POST_KIND_META,
} from "@/lib/domain/brotherhoods";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const definition = getBrotherhoodDefinition(slug);
  if (!definition) return { title: "Brotherhood" };
  return { title: definition.name, description: definition.description };
}

export default async function BrotherhoodDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ kind?: string; with?: string }>;
}) {
  const { slug } = await params;
  const { kind: kindParam, with: standingWith } = await searchParams;
  const user = await requireUser();
  const brotherhood = await getBrotherhood(slug);
  if (!brotherhood) notFound();

  const kind = parsePostKind(kindParam);
  const [member, posts, count] = await Promise.all([
    isMember(user.id, brotherhood.id),
    listPosts(brotherhood.id),
    memberCount(brotherhood.id),
  ]);
  const counts = countByKind(posts);
  const visible = kind ? posts.filter((post) => post.kind === kind) : posts;
  const openChallenges = posts.filter((post) => post.kind === "challenge").slice(0, 3);
  const trail = getOpenTrail(brotherhood.slug);
  const empty = kind ? POST_KIND_META[kind].empty : "The camp is quiet. Speak first.";
  const defaultKind = kind ?? (standingWith ? "support" : "win");

  return (
    <div className="space-y-8">
      <p className="text-sm">
        <Link href="/brotherhoods" className="text-muted-foreground hover:text-accent">
          ← Brotherhoods
        </Link>
      </p>

      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Brotherhood</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
          <h1 className="text-4xl sm:text-5xl">{brotherhood.name}</h1>
          <p className="text-sm text-muted-foreground">{count} on the trail</p>
        </div>
        <p className="mt-3 max-w-2xl text-muted-foreground">{brotherhood.description}</p>
        <p className="mt-2 text-sm">{brotherhood.focus}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {member ? (
            <Badge variant="secondary">You are on this trail</Badge>
          ) : (
            <JoinButton slug={brotherhood.slug} size="default" />
          )}
        </div>
      </header>

      {trail && (
        <section className="rounded-xl border border-accent/30 bg-accent/5 p-6">
          <p className="text-[11px] uppercase tracking-[0.2em] text-accent">This week&apos;s trail</p>
          <h2 className="mt-2 font-display text-3xl">{trail.title}</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{trail.body}</p>
          {member && (
            <p className="mt-4">
              <Link
                href={`/brotherhoods/${brotherhood.slug}?kind=challenge#speak`}
                className="text-sm text-accent hover:underline"
              >
                Open this as a challenge
              </Link>
            </p>
          )}
        </section>
      )}

      <Covenant compact />

      {member && (
        <PostForm
          key={`${defaultKind}-${standingWith ?? ""}`}
          brotherhoodId={brotherhood.id}
          slug={brotherhood.slug}
          defaultKind={defaultKind}
          standingWith={standingWith ?? null}
        />
      )}

      {!member && (
        <p className="text-sm text-muted-foreground">
          Join to log a win, name a failure, open a challenge, or offer support. You can still read.
        </p>
      )}

      {member && openChallenges.length > 0 && kind === null && (
        <section className="space-y-3">
          <h2 className="text-2xl">Open challenges</h2>
          <ul className="divide-y divide-border rounded-xl border border-border bg-card">
            {openChallenges.map((post) => (
              <li key={post.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="min-w-0 text-sm sm:line-clamp-2">
                  <span className="font-medium">{post.authorName}</span>
                  <span className="text-muted-foreground"> — {post.content}</span>
                </p>
                <Link
                  href={`/brotherhoods/${brotherhood.slug}?kind=support&with=${encodeURIComponent(post.authorName)}#speak`}
                  className="shrink-0 text-sm text-accent hover:underline"
                >
                  Stand with {post.authorName}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-2xl">The camp</h2>
          <KindFilter slug={brotherhood.slug} active={kind} counts={counts} />
        </div>
        {visible.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border px-5 py-8 text-sm text-muted-foreground">
            {empty}
          </p>
        ) : (
          <ul className="space-y-4">
            {visible.map((post) => (
              <li key={post.id}>
                <PostCard post={post} slug={brotherhood.slug} canStandWith={member} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
