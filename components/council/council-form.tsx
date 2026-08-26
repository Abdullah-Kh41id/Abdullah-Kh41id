"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { consultCouncilAction } from "@/actions/council";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function CouncilForm() {
  const router = useRouter();
  const [challenge, setChallenge] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await consultCouncilAction(challenge);
          if (result && "error" in result && result.error) {
            setError(result.error);
            return;
          }
          setChallenge("");
          setError(null);
          router.refresh();
        });
      }}
    >
      <Textarea
        value={challenge}
        onChange={(event) => setChallenge(event.target.value)}
        placeholder="I am afraid of starting my business. I keep polishing instead of speaking to customers."
        className="min-h-32"
      />
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Convening…" : "Convene the council"}
      </Button>
    </form>
  );
}
