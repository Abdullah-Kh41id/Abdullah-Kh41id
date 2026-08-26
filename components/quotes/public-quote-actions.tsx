"use client";

import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { respondToQuoteAction } from "@/actions/public-quote";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { QuoteStatus } from "@/types/database";

export function PublicQuoteActions({
  token,
  initialStatus,
  intent,
}: {
  token: string;
  initialStatus: QuoteStatus;
  intent?: "accept" | "decline";
}) {
  const [status, setStatus] = useState<QuoteStatus>(initialStatus);
  const [isPending, startTransition] = useTransition();
  const [declineOpen, setDeclineOpen] = useState(intent === "decline");
  const [error, setError] = useState<string | undefined>();

  function respond(response: "accepted" | "declined") {
    setError(undefined);
    startTransition(async () => {
      const result = await respondToQuoteAction(token, response);
      if (result.error) {
        setError(result.error);
        return;
      }
      if (result.status) setStatus(result.status);
      setDeclineOpen(false);
    });
  }

  if (status === "accepted") {
    return (
      <div id="respond" className="flex flex-col items-center gap-2 rounded-lg bg-success/10 p-6 text-center">
        <CheckCircle2 className="size-10 text-success" />
        <p className="text-lg font-semibold">Quote accepted!</p>
        <p className="text-sm text-muted-foreground">
          Thanks for confirming — we&apos;ll be in touch shortly to get this booked in.
        </p>
      </div>
    );
  }

  if (status === "declined") {
    return (
      <div id="respond" className="flex flex-col items-center gap-2 rounded-lg bg-muted p-6 text-center">
        <XCircle className="size-10 text-muted-foreground" />
        <p className="text-lg font-semibold">Quote declined</p>
        <p className="text-sm text-muted-foreground">
          No problem at all — thanks for letting us know.
        </p>
      </div>
    );
  }

  return (
    <div id="respond" className="flex flex-col gap-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          size="lg"
          className="flex-1 gap-2"
          onClick={() => respond("accepted")}
          disabled={isPending}
          autoFocus={intent === "accept"}
        >
          {isPending ? <Loader2 className="size-4 animate-spin" /> : <CheckCircle2 className="size-4" />}
          Accept Quote
        </Button>
        <Button
          size="lg"
          variant="outline"
          className="flex-1 gap-2"
          onClick={() => setDeclineOpen(true)}
          disabled={isPending}
        >
          <XCircle className="size-4" />
          Decline Quote
        </Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}

      <Dialog open={declineOpen} onOpenChange={setDeclineOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline this quote?</DialogTitle>
            <DialogDescription>
              Let us know if you change your mind — we can always send a new quote later.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclineOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={() => respond("declined")} disabled={isPending}>
              {isPending && <Loader2 className="size-4 animate-spin" />}
              Yes, decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
