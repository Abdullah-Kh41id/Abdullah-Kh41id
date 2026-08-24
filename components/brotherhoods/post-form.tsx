"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { createPostAction } from "@/actions/brotherhood";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { PostKind } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const KINDS: { id: PostKind; label: string }[] = [
  { id: "win", label: "Win" },
  { id: "failure", label: "Failure" },
  { id: "challenge", label: "Challenge" },
  { id: "support", label: "Support" },
];

export function PostForm({ brotherhoodId }: { brotherhoodId: string }) {
  const router = useRouter();
  const [kind, setKind] = useState<PostKind>("win");
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="rounded-xl border border-border bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await createPostAction({ brotherhoodId, kind, content });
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
      <div className="mt-3 flex flex-wrap gap-2">
        {KINDS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setKind(item.id)}
            className={cn(
              "rounded-full border px-3 py-1 text-xs uppercase tracking-wider",
              kind === item.id ? "border-accent text-accent" : "border-border text-muted-foreground"
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
      <Textarea
        className="mt-3 min-h-24"
        value={content}
        onChange={(event) => setContent(event.target.value)}
        placeholder="A win, a miss, a challenge, or a hand. No performance."
      />
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      <Button type="submit" className="mt-3" disabled={pending}>
        {pending ? "Sending…" : "Post"}
      </Button>
    </form>
  );
}
