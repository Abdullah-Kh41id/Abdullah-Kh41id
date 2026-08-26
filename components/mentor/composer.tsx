"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { askMentorAction } from "@/actions/mentor";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { MENTOR_DIFFICULTIES } from "@/lib/domain/mentor";

export function MentorComposer() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit(text: string) {
    startTransition(async () => {
      try {
        const result = await askMentorAction(text);
        if (result && "error" in result && result.error) {
          setError(result.error);
          return;
        }
        setMessage("");
        setError(null);
        router.refresh();
      } catch {
        setError("The mentor could not answer just now. Try again in a moment.");
      }
    });
  }

  return (
    <form
      className="space-y-3 rounded-xl border border-border bg-card/70 p-4"
      onSubmit={(event) => {
        event.preventDefault();
        submit(message);
      }}
    >
      <label htmlFor="mentor-difficulty" className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
        The difficulty
      </label>
      <Textarea
        id="mentor-difficulty"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="What are you avoiding, afraid of, or responsible for?"
        className="min-h-28"
        disabled={pending}
      />
      <ul className="flex flex-wrap gap-2">
        {MENTOR_DIFFICULTIES.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setMessage(item.text);
                setError(null);
              }}
              className="rounded-full border border-border px-3 py-1 text-xs text-stone hover:border-accent/50 hover:text-foreground disabled:opacity-50"
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending || message.trim().length < 8}>
        {pending ? "Considering…" : "Seek counsel"}
      </Button>
    </form>
  );
}
