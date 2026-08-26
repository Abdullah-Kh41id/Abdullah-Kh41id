import { notFound } from "next/navigation";

import { QuestCard } from "@/components/quests/quest-card";
import { Progress } from "@/components/ui/progress";
import { requireUser } from "@/lib/data/session";
import { getExpedition, listQuests } from "@/lib/data/repository";
import { PILLAR_LABEL } from "@/lib/domain/momentum";

export const dynamic = "force-dynamic";

export default async function ExpeditionDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await requireUser();
  const expedition = await getExpedition(user.id, id);
  if (!expedition) notFound();
  const quests = await listQuests(user.id, expedition.id);
  const done = quests.filter((item) => item.status === "completed").length;
  const pct = quests.length ? Math.round((done / quests.length) * 100) : 0;

  return (
    <div className="space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">
          {PILLAR_LABEL[expedition.pillar]} · {expedition.status}
        </p>
        <h1 className="mt-2 text-4xl sm:text-5xl">{expedition.title}</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">{expedition.description}</p>
        <p className="mt-4 text-sm">Why this climb: {expedition.why}</p>
        <div className="mt-6 max-w-md">
          <div className="mb-2 flex justify-between text-xs text-muted-foreground">
            <span>Road complete</span>
            <span>
              {done}/{quests.length}
            </span>
          </div>
          <Progress value={pct} indicatorClassName="bg-accent" />
        </div>
      </header>
      <section className="grid gap-4">
        {quests.map((quest) => (
          <QuestCard key={`${quest.id}-${quest.status}`} quest={quest} />
        ))}
      </section>
    </div>
  );
}
