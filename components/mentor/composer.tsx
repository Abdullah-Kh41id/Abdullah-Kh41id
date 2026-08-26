"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { askMentorAction } from "@/actions/mentor";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function MentorComposer() {
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="sticky bottom-16 space-y-3 rounded-xl border border-border bg-background/95 p-4 backdrop-blur md:bottom-0"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await askMentorAction(message);
          if (result && "error" in result && result.error) {
            setError(result.error);
            return;
          }
          setMessage("");
          setError(null);
          router.refresh();
        });
      }}
    >
      <Textarea
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="What are you avoiding, afraid of, or responsible for?"
        className="min-h-24"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Listening…" : "Ask the mentor"}
      </Button>
    </form>
  );
}
