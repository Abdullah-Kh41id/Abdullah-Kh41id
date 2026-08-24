import Link from "next/link";

import { JoinButton } from "@/components/brotherhoods/join-button";
import { requireUser } from "@/lib/data/session";
import { getMemberships, listBrotherhoods, memberCount } from "@/lib/data/repository";

export const metadata = { title: "Brotherhoods" };

export default async function BrotherhoodsPage() {
  const user = await requireUser();
  const [all, mine] = await Promise.all([listBrotherhoods(), getMemberships(user.id)]);
  const mineIds = new Set(mine.map((item) => item.id));
  const counts = await Promise.all(all.map(async (item) => [item.id, await memberCount(item.id)] as const));
  const countMap = Object.fromEntries(counts);

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Brotherhoods</p>
        <h1 className="mt-2 text-4xl">Do not climb alone</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Share wins without theatre. Share failures without collapse. Run challenges. Keep each other
          honest. Isolation is a luxury stagnation cannot afford.
        </p>
      </header>
      <ul className="grid gap-4 md:grid-cols-2">
        {all.map((item) => (
          <li key={item.id} className="flex flex-col rounded-xl border border-border bg-card p-6">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-display text-3xl">{item.name}</h2>
              <span className="text-xs text-muted-foreground">{countMap[item.id] ?? 0} on the trail</span>
            </div>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{item.description}</p>
            <p className="mt-3 text-sm">{item.focus}</p>
            <div className="mt-5 flex items-center gap-3">
              <Link href={`/brotherhoods/${item.slug}`} className="text-sm text-accent hover:underline">
                Enter
              </Link>
              {!mineIds.has(item.id) && <JoinButton slug={item.slug} />}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
