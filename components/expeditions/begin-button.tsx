"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { beginExpeditionAction } from "@/actions/expedition";
import { Button } from "@/components/ui/button";

export function BeginExpeditionButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <Button
      type="button"
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          const result = await beginExpeditionAction(slug);
          if (result && "id" in result) router.push(`/expeditions/${result.id}`);
          else router.refresh();
        })
      }
    >
      {pending ? "Charting…" : "Begin"}
    </Button>
  );
}
