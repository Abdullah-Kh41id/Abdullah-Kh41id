"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Compass,
  LayoutDashboard,
  Mountain,
  Sparkles,
  Users,
  UserRound,
} from "lucide-react";

import { signOut } from "@/actions/auth";
import { Mark } from "@/components/brand/mark";
import { Button } from "@/components/ui/button";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Command", icon: LayoutDashboard },
  { href: "/expeditions", label: "Expedition", icon: Mountain },
  { href: "/brotherhoods", label: "Brotherhood", icon: Users },
  { href: "/mentor", label: "Mentor", icon: Compass },
  { href: "/council", label: "Council", icon: Sparkles },
  { href: "/figures", label: "Figures", icon: BookOpen },
  { href: "/profile", label: "Character", icon: UserRound },
];

export function AppSidebar({ name, momentum }: { name: string; momentum: number }) {
  const pathname = usePathname();
  return (
    <aside className="hidden w-60 shrink-0 flex-col border-r border-border/80 bg-card/40 md:flex">
      <Link href="/dashboard" className="flex items-center gap-2.5 px-5 py-6">
        <Mark className="size-8 text-accent" gold />
        <span className="font-display text-lg tracking-[0.12em]">{APP_NAME}</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-0.5 px-3">
        {LINKS.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground",
                active && "bg-secondary text-foreground"
              )}
            >
              <link.icon className="size-4" />
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-border/80 px-5 py-4">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className="mt-0.5 text-xs text-accent">Momentum {momentum}</p>
        <form action={signOut} className="mt-3">
          <Button type="submit" variant="ghost" size="sm" className="px-0 text-muted-foreground">
            Leave camp
          </Button>
        </form>
      </div>
    </aside>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const items = LINKS.slice(0, 5);
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border/80 bg-background/95 backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {items.map((link) => {
          const active = pathname === link.href || pathname.startsWith(`${link.href}/`);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] uppercase tracking-wider text-muted-foreground",
                  active && "text-accent"
                )}
              >
                <link.icon className="size-4" />
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
