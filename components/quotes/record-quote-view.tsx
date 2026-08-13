"use client";

import { useEffect } from "react";

import { recordQuoteViewAction } from "@/actions/public-quote";

export function RecordQuoteView({ token }: { token: string }) {
  useEffect(() => {
    recordQuoteViewAction(token);
    // Only record once per page load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
