import Link from "next/link";

import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 px-4 text-center">
      <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Off the trail</p>
      <h1 className="text-5xl">This path does not exist</h1>
      <p className="max-w-md text-muted-foreground">Return to the mountain. The work is still there.</p>
      <Button asChild>
        <Link href="/">Home</Link>
      </Button>
    </div>
  );
}
