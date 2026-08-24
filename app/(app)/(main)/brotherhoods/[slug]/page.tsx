import { notFound } from "next/navigation";

import { JoinButton } from "@/components/brotherhoods/join-button";
import { PostForm } from "@/components/brotherhoods/post-form";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/data/session";
import { getBrotherhood, isMember, listPosts } from "@/lib/data/repository";
import { formatRelative } from "@/lib/utils";

export default async function BrotherhoodDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const user = await requireUser();
  const brotherhood = await getBrotherhood(slug);
  if (!brotherhood) notFound();
  const [member, posts] = await Promise.all([
    isMember(user.id, brotherhood.id),
    listPosts(brotherhood.id),
  ]);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Brotherhood</p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{brotherhood.name}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{brotherhood.description}</p>
        {!member && (
          <div className="mt-5">
            <JoinButton slug={brotherhood.slug} />
          </div>
        )}
      </header>
      {member && <PostForm brotherhoodId={brotherhood.id} />}
      <ul className="space-y-4">
        {posts.map((post) => (
          <li key={post.id} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <p className="text-sm font-medium">{post.authorName}</p>
              <Badge variant="outline">{post.kind}</Badge>
              <span className="ml-auto text-xs text-muted-foreground">{formatRelative(post.createdAt)}</span>
            </div>
            <p className="mt-3 text-sm leading-relaxed">{post.content}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
