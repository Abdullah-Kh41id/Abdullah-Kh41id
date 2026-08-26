import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import { POST_KIND_META, POST_KINDS } from "@/lib/domain/brotherhoods";
import type { BrotherhoodPost, PostKind } from "@/lib/domain/types";
import { cn, formatRelative } from "@/lib/utils";

const KIND_BADGE: Record<PostKind, string> = {
  win: "border-transparent bg-success/20 text-success-foreground",
  failure: "border-transparent bg-secondary text-muted-foreground",
  challenge: "border-transparent bg-accent/20 text-accent",
  support: "border-transparent bg-primary/25 text-foreground",
};

export function PostCard({
  post,
  slug,
  canStandWith = false,
}: {
  post: BrotherhoodPost;
  slug: string;
  canStandWith?: boolean;
}) {
  const meta = POST_KIND_META[post.kind];
  return (
    <article className="rounded-xl border border-border bg-card p-5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="text-sm font-medium">{post.authorName}</p>
        <Badge variant="outline" className={cn("capitalize", KIND_BADGE[post.kind])}>
          {meta.label}
        </Badge>
        <span className="ml-auto text-xs text-muted-foreground">{formatRelative(post.createdAt)}</span>
      </div>
      <p className="mt-1 text-[11px] uppercase tracking-wider text-muted-foreground">{meta.kicker}</p>
      <p className="mt-3 text-sm leading-relaxed">{post.content}</p>
      {canStandWith && post.kind === "challenge" && (
        <p className="mt-4">
          <Link
            href={`/brotherhoods/${slug}?kind=support&with=${encodeURIComponent(post.authorName)}#speak`}
            className="text-sm text-accent hover:underline"
          >
            Stand with {post.authorName}
          </Link>
        </p>
      )}
    </article>
  );
}

export function Pulse({
  counts,
}: {
  counts: { win: number; failure: number; challenge: number; support: number };
}) {
  return (
    <p className="text-xs text-muted-foreground">
      {POST_KINDS.map((kind) => `${counts[kind]} ${POST_KIND_META[kind].plural.toLowerCase()}`).join(" · ")}
    </p>
  );
}
