import Link from "next/link";

import { FIGURES } from "@/lib/domain/figures";
import { PILLAR_LABEL } from "@/lib/domain/momentum";

export const metadata = { title: "Great Figures" };

export default function FiguresPage() {
  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Great Figures Library</p>
        <h1 className="mt-2 text-4xl">Study the method, not the myth</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Biography, principles, lessons, mistakes, and a decision framework. Take what is true. Leave
          the costume. Apply something before you admire them.
        </p>
      </header>
      <ul className="grid gap-4 sm:grid-cols-2">
        {FIGURES.map((figure) => (
          <li key={figure.slug}>
            <Link
              href={`/figures/${figure.slug}`}
              className="block rounded-xl border border-border bg-card p-6 hover:border-accent/40"
            >
              <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{figure.era}</p>
              <h2 className="mt-1 font-display text-3xl">{figure.name}</h2>
              <p className="mt-1 text-sm text-accent">{figure.epithet}</p>
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{figure.biography}</p>
              <p className="mt-3 text-xs text-stone">
                {figure.pillars.map((pillar) => PILLAR_LABEL[pillar]).join(" · ")}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
