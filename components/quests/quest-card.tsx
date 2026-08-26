"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { completeQuestAction, type CompleteQuestSuccess } from "@/actions/expedition";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { KIND_LABEL, PILLAR_LABEL } from "@/lib/domain/momentum";
import type { Quest } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

export function QuestCard({
  quest,
  compact = false,
  onLogged,
}: {
  quest: Quest;
  compact?: boolean;
  onLogged?: (result: CompleteQuestSuccess) => void;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [open, setOpen] = useState(false);
  const [proof, setProof] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [logged, setLogged] = useState(quest.status === "completed");
  const done = logged || quest.status === "completed";

  useEffect(() => {
    if (quest.status === "completed") setLogged(true);
  }, [quest.id, quest.status]);

  function finish(result?: CompleteQuestSuccess) {
    setLogged(true);
    setOpen(false);
    setProof("");
    setError(null);
    if (result) onLogged?.(result);
    router.refresh();
  }

  function submit() {
    if (inFlight.current || pending || done) return;
    inFlight.current = true;
    setError(null);
    startTransition(async () => {
      const result = await completeQuestAction(quest.id, proof);
      if (result && "error" in result && result.error) {
        // A retried first log used to land here. Treat it as success so Command can refresh.
        if (/already complete/i.test(result.error)) {
          finish();
          return;
        }
        inFlight.current = false;
        setError(result.error);
        return;
      }
      finish(result && "success" in result ? result : undefined);
    });
  }

  return (
    <article
      className={cn(
        "rounded-xl border border-border bg-card p-5",
        done && "opacity-70"
      )}
    >
      <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
        <span>{PILLAR_LABEL[quest.pillar]}</span>
        <span className="text-border">·</span>
        <span>{KIND_LABEL[quest.kind]}</span>
        <span className="ml-auto text-accent">+{quest.momentumValue} momentum</span>
      </div>
      <h3 className="mt-2 font-sans text-base font-semibold">{quest.title}</h3>
      {!compact && <p className="mt-1 text-sm text-muted-foreground">{quest.description}</p>}
      {done ? (
        <p className="mt-3 text-xs text-accent">Complete{quest.proof ? ` — ${quest.proof}` : ""}</p>
      ) : open ? (
        <div className="mt-4 space-y-3">
          <Textarea
            value={proof}
            onChange={(event) => setProof(event.target.value)}
            placeholder="What did you actually do? Be specific."
            className="min-h-24"
          />
          {error && <p className="text-sm text-destructive">{error}</p>}
          <div className="flex gap-2">
            <Button type="button" onClick={submit} disabled={pending}>
              {pending ? "Recording…" : "Log the work"}
            </Button>
            <Button type="button" variant="ghost" onClick={() => setOpen(false)}>
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <Button type="button" size="sm" className="mt-4" onClick={() => setOpen(true)}>
          Mark done
        </Button>
      )}
    </article>
  );
}
