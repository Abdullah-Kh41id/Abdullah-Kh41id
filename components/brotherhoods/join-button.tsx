"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";

import { joinBrotherhoodAction } from "@/actions/brotherhood";
import { Button } from "@/components/ui/button";

export function JoinButton({ slug }: { slug: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={pending}
      onClick={() =>
        startTransition(async () => {
          await joinBrotherhoodAction(slug);
          router.refresh();
        })
      }
    >
      {pending ? "Joining…" : "Join"}
    </Button>
  );
}
