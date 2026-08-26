import Link from "next/link";

import { Wordmark } from "@/components/brand/wordmark";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/#enemy", label: "The enemy", hideOnMobile: true },
  { href: "/#pillars", label: "Pillars", hideOnMobile: true },
  { href: "/manifesto", label: "Manifesto", hideOnMobile: true },
  { href: "/login", label: "Enter" },
];

export function SiteHeader({ solid = false }: { solid?: boolean }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border/50 backdrop-blur-md",
        solid ? "bg-background" : "bg-background/80"
      )}
    >
      <div className="mx-auto flex h-[4.25rem] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Wordmark />
        <nav className="flex items-center gap-7 text-[13px] text-muted-foreground">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "transition-colors hover:text-foreground",
                item.hideOnMobile && "hidden sm:inline"
              )}
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/signup"
            className="rounded-md bg-primary px-3.5 py-1.5 font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Begin the climb
          </Link>
        </nav>
      </div>
    </header>
  );
}
