import Link from "next/link";

import { Mark } from "@/components/brand/mark";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border/60 backdrop-blur-md",
        solid ? "bg-background" : "bg-background/75"
      )}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 text-foreground">
          <Mark className="size-8 text-accent" gold />
          <span className="font-display text-xl tracking-[0.14em]">{APP_NAME}</span>
        </Link>
        <nav className="flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/#pillars" className="hidden hover:text-foreground sm:inline">
            Pillars
          </Link>
          <Link href="/manifesto" className="hidden hover:text-foreground sm:inline">
            Manifesto
          </Link>
          <Link href="/login" className="hover:text-foreground">
            Enter
          </Link>
          <Link
            href="/signup"
            className="rounded-md bg-primary px-3.5 py-1.5 font-medium text-primary-foreground hover:bg-primary/90"
          >
            Begin the climb
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="font-display tracking-[0.18em] text-foreground/80">{APP_NAME}</p>
        <p>A lifelong commitment to growth. Software is the vehicle. The climb is yours.</p>
        <div className="flex gap-4">
          <Link href="/manifesto" className="hover:text-foreground">
            Manifesto
          </Link>
          <Link href="/terms" className="hover:text-foreground">
            Terms
          </Link>
          <Link href="/privacy" className="hover:text-foreground">
            Privacy
          </Link>
        </div>
      </div>
    </footer>
  );
}
