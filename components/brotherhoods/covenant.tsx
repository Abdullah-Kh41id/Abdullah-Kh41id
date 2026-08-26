import { COVENANT } from "@/lib/domain/brotherhoods";

export function Covenant({ compact = false }: { compact?: boolean }) {
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">How we speak</p>
      {!compact && (
        <p className="mt-2 text-sm text-muted-foreground">
          This is not a feed. Isolation is a luxury stagnation cannot afford. Wins, failures,
          challenges, and support — or stay quiet until you have one.
        </p>
      )}
      <ul className={compact ? "mt-3 space-y-2 text-sm" : "mt-4 grid gap-2 sm:grid-cols-2 text-sm"}>
        {COVENANT.map((rule) => (
          <li key={rule} className="border-l-2 border-accent/50 pl-3 text-muted-foreground">
            {rule}
          </li>
        ))}
      </ul>
    </section>
  );
}
