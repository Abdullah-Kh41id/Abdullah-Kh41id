"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createPostAction } from "@/actions/brotherhood";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { POST_KIND_META, POST_KINDS } from "@/lib/domain/brotherhoods";
import type { PostKind } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const MAX = 800;

export function PostForm({
  brotherhoodId,
  slug,
  defaultKind = "win",
  standingWith,
}: {
  brotherhoodId: string;
  slug: string;
  defaultKind?: PostKind;
  standingWith?: string | null;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<PostKind>(defaultKind);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const meta = POST_KIND_META[kind];
  const remaining = MAX - content.length;

  return (
    <form
      id="speak"
      className="rounded-xl border border-border bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await createPostAction({ brotherhoodId, slug, kind, content });
          if (result && "error" in result && result.error) {
            setError(result.error);
            return;
          }
          setContent("");
          setError(null);
          router.refresh();
        });
      }}
    >
      <p className="text-sm font-medium">Speak to the brotherhood</p>
      <p className="mt-1 text-sm text-muted-foreground">{meta.prompt}</p>
      {standingWith && kind === "support" && (
        <p className="mt-2 text-sm text-accent">Standing with {standingWith}.</p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {POST_KINDS.map((id) => (
          <button
            key={id}
            type="button"
            onClick={() => setKind(id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs uppercase tracking-wider",
              kind === id ? "border-accent text-accent" : "border-border text-muted-foreground"
            )}
          >
            {POST_KIND_META[id].label}
          </button>
        ))}
      </div>
      <Textarea
        className="mt-3 min-h-28"
        value={content}
        maxLength={MAX}
        onChange={(event) => setContent(event.target.value)}
        placeholder={
          standingWith && kind === "support"
            ? `A specific hand for ${standingWith}. What will you do, or what did you see?`
            : meta.placeholder
        }
      />
      <div className="mt-2 flex items-center justify-between gap-3">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">{meta.kicker}</p>
        <p className={cn("text-xs text-muted-foreground", remaining < 40 && "text-destructive")}>
          {remaining}
        </p>
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <Button type="submit" className="mt-3" disabled={pending || content.trim().length < 12}>
        {pending ? "Sending…" : meta.verb}
      </Button>
    </form>
  );
}
