"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { joinBrotherhoodAction } from "@/actions/brotherhood";
import { Button } from "@/components/ui/button";

export function JoinButton({ slug, size = "sm" }: { slug: string; size?: "sm" | "default" }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-start gap-1">
      <Button
        type="button"
        size={size}
        variant="outline"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await joinBrotherhoodAction(slug);
            if (result && "error" in result && result.error) {
              setError(result.error);
              return;
            }
            setError(null);
            router.refresh();
          })
        }
      >
        {pending ? "Joining…" : "Join"}
      </Button>
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
