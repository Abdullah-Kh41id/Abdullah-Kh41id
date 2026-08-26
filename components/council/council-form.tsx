"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { consultCouncilAction } from "@/actions/council";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { COUNCIL_CHALLENGES } from "@/lib/domain/council";
import { COUNCIL_DEFAULT_SLUGS, FIGURES } from "@/lib/domain/figures";
import { cn } from "@/lib/utils";

export function CouncilForm() {
  const router = useRouter();
  const [challenge, setChallenge] = useState("");
  const [selected, setSelected] = useState<string[]>([...COUNCIL_DEFAULT_SLUGS]);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const countLabel = useMemo(() => {
    if (selected.length === 0) return "Default four will sit";
    if (selected.length === 1) return "Choose at least two minds";
    return `${selected.length} sitting`;
  }, [selected.length]);

  function toggle(slug: string) {
    setSelected((current) => {
      if (current.includes(slug)) {
        return current.filter((item) => item !== slug);
      }
      if (current.length >= 5) return current;
      return [...current, slug];
    });
  }

  return (
    <form
      className="space-y-4 rounded-xl border border-border bg-card/70 p-4 sm:p-5"
      onSubmit={(event) => {
        event.preventDefault();
        if (selected.length === 1) {
          setError("Choose at least two minds, or none to use the default four.");
          return;
        }
        startTransition(async () => {
          try {
            const result = await consultCouncilAction(challenge, selected);
            if (result && "error" in result && result.error) {
              setError(result.error);
              return;
            }
            setChallenge("");
            setError(null);
            router.refresh();
          } catch {
            setError("The council could not convene just now. Try again in a moment.");
          }
        });
      }}
    >
      <div>
        <label htmlFor="council-challenge" className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          The challenge
        </label>
        <Textarea
          id="council-challenge"
          value={challenge}
          onChange={(event) => setChallenge(event.target.value)}
          placeholder="I am afraid of starting my business. I keep polishing instead of speaking to customers."
          className="mt-2 min-h-32"
          disabled={pending}
        />
      </div>
      <ul className="flex flex-wrap gap-2">
        {COUNCIL_CHALLENGES.map((item) => (
          <li key={item.label}>
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                setChallenge(item.text);
                setError(null);
              }}
              className="rounded-full border border-border px-3 py-1 text-xs text-stone hover:border-accent/50 hover:text-foreground disabled:opacity-50"
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
      <fieldset>
        <legend className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Who sits · {countLabel}
        </legend>
        <p className="mt-1 text-xs text-muted-foreground">Two to five. Method, not costume.</p>
        <ul className="mt-3 flex flex-wrap gap-2">
          {FIGURES.map((figure) => {
            const active = selected.includes(figure.slug);
            return (
              <li key={figure.slug}>
                <button
                  type="button"
                  disabled={pending || (!active && selected.length >= 5)}
                  onClick={() => toggle(figure.slug)}
                  className={cn(
                    "rounded-full border px-3 py-1 text-xs transition-colors disabled:opacity-50",
                    active
                      ? "border-accent/60 bg-accent/10 text-foreground"
                      : "border-border text-stone hover:border-accent/40 hover:text-foreground"
                  )}
                >
                  {figure.name}
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit" disabled={pending || challenge.trim().length < 12 || selected.length === 1}>
        {pending ? "Convening…" : "Convene the council"}
      </Button>
    </form>
  );
}
