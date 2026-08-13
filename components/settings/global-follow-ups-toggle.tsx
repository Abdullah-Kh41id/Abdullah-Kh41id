"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { toggleGlobalFollowUpsAction } from "@/actions/settings";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function GlobalFollowUpsToggle({ initialEnabled }: { initialEnabled: boolean }) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [isPending, startTransition] = useTransition();

  function handleChange(next: boolean) {
    setEnabled(next);
    startTransition(async () => {
      const result = await toggleGlobalFollowUpsAction(next);
      if (result?.error) {
        toast.error(result.error);
        setEnabled(!next);
      } else {
        toast.success(next ? "Follow-ups enabled for new quotes" : "Follow-ups disabled for new quotes");
      }
    });
  }

  return (
    <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
      <div>
        <Label htmlFor="global-follow-ups" className="text-sm font-medium">
          Automatic follow-ups
        </Label>
        <p className="text-xs text-muted-foreground">
          When enabled, every new quote you send gets the Day 2/5/10 sequence automatically.
        </p>
      </div>
      <Switch
        id="global-follow-ups"
        checked={enabled}
        disabled={isPending}
        onCheckedChange={handleChange}
      />
    </div>
  );
}
