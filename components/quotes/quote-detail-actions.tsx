"use client";

import { useState, useTransition } from "react";
import { Copy, Loader2, Send } from "lucide-react";
import { toast } from "sonner";

import { sendDraftQuoteAction, toggleQuoteFollowUpsAction } from "@/actions/quotes";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import type { QuoteStatus } from "@/types/database";

export function QuoteDetailActions({
  quoteId,
  status,
  publicUrl,
  followUpsEnabled,
}: {
  quoteId: string;
  status: QuoteStatus;
  publicUrl: string;
  followUpsEnabled: boolean;
}) {
  const [isSending, startSending] = useTransition();
  const [isToggling, startToggling] = useTransition();
  const [enabled, setEnabled] = useState(followUpsEnabled);

  function handleSend() {
    startSending(async () => {
      const result = await sendDraftQuoteAction(quoteId);
      if (result?.error) {
        toast.error(result.error);
      } else {
        toast.success("Quote sent! Follow-ups are scheduled automatically.");
      }
    });
  }

  function handleCopy() {
    navigator.clipboard.writeText(publicUrl);
    toast.success("Quote link copied to clipboard");
  }

  function handleToggle(next: boolean) {
    setEnabled(next);
    startToggling(async () => {
      const result = await toggleQuoteFollowUpsAction(quoteId, next);
      if (result?.error) {
        toast.error(result.error);
        setEnabled(!next);
      } else {
        toast.success(next ? "Follow-ups enabled" : "Follow-ups disabled");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        {status === "draft" && (
          <Button onClick={handleSend} disabled={isSending} size="lg" className="gap-2">
            {isSending ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
            {isSending ? "Sending…" : "Send Quote"}
          </Button>
        )}
        {status !== "draft" && (
          <Button onClick={handleCopy} variant="outline" size="lg" className="gap-2">
            <Copy className="size-4" />
            Copy quote link
          </Button>
        )}
      </div>

      {status !== "draft" && (
        <div className="flex items-center justify-between rounded-lg border border-border px-4 py-3">
          <div>
            <Label htmlFor="follow-ups-toggle" className="text-sm font-medium">
              Automatic follow-ups
            </Label>
            <p className="text-xs text-muted-foreground">
              Day 2, 5 and 10 reminders until the customer responds.
            </p>
          </div>
          <Switch
            id="follow-ups-toggle"
            checked={enabled}
            disabled={isToggling}
            onCheckedChange={handleToggle}
          />
        </div>
      )}
    </div>
  );
}
