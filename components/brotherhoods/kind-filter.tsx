import Link from "next/link";

import { POST_KIND_META, POST_KINDS } from "@/lib/domain/brotherhoods";
import type { PostKind } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

export function KindFilter({
  slug,
  active,
  counts,
}: {
  slug: string;
  active: PostKind | null;
  counts: { all: number; win: number; failure: number; challenge: number; support: number };
}) {
  const items: { id: PostKind | "all"; label: string; count: number }[] = [
    { id: "all", label: "All", count: counts.all },
    ...POST_KINDS.map((id) => ({
      id,
      label: POST_KIND_META[id].plural,
      count: counts[id],
    })),
  ];

  return (
    <nav aria-label="Filter by kind" className="flex flex-wrap gap-2">
      {items.map((item) => {
        const href = item.id === "all" ? `/brotherhoods/${slug}` : `/brotherhoods/${slug}?kind=${item.id}`;
        const isActive = item.id === "all" ? active === null : active === item.id;
        return (
          <Link
            key={item.id}
            href={href}
            className={cn(
              "rounded-full border px-3 py-1 text-xs uppercase tracking-wider",
              isActive ? "border-accent text-accent" : "border-border text-muted-foreground hover:text-foreground"
            )}
          >
            {item.label}
            <span className="ml-1.5 tabular-nums text-muted-foreground">{item.count}</span>
          </Link>
        );
      })}
    </nav>
  );
}
