import { PILLAR_LABEL } from "@/lib/domain/momentum";
import type { Pillar } from "@/lib/domain/types";
import { Progress } from "@/components/ui/progress";

export function PillarScores({
  mind,
  body,
  spirit,
}: {
  mind: number;
  body: number;
  spirit: number;
}) {
  const items: { pillar: Pillar; value: number }[] = [
    { pillar: "mind", value: mind },
    { pillar: "body", value: body },
    { pillar: "spirit", value: spirit },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      {items.map((item) => (
        <div key={item.pillar} className="rounded-xl border border-border bg-card p-4">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-muted-foreground">{PILLAR_LABEL[item.pillar]}</p>
            <p className="font-display text-2xl">{item.value}</p>
          </div>
          <Progress value={item.value} className="mt-3" indicatorClassName="bg-accent" />
        </div>
      ))}
    </div>
  );
}
