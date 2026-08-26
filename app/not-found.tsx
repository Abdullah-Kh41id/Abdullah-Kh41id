import Link from "next/link";

import { Eyebrow } from "@/components/brand/eyebrow";
import { MarketingShell } from "@/components/marketing/marketing-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <MarketingShell solid>
      <div className="flex flex-col items-center justify-center gap-6 px-4 py-28 text-center">
        <Eyebrow>Off the trail</Eyebrow>
        <h1 className="text-5xl">This path does not exist</h1>
        <p className="max-w-md text-muted-foreground">Return to the mountain. The work is still there.</p>
        <Button asChild>
          <Link href="/">Home</Link>
        </Button>
      </div>
    </MarketingShell>
  );
}
