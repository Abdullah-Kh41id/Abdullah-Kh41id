import Link from "next/link";
import { redirect } from "next/navigation";

import { BeginExpeditionButton } from "@/components/expeditions/begin-button";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/data/session";
import { getProfile, listExpeditions } from "@/lib/data/repository";
import { EXPEDITION_TEMPLATES } from "@/lib/domain/expeditions";
import { PILLAR_LABEL } from "@/lib/domain/momentum";

export const metadata = { title: "Expeditions" };

export default async function ExpeditionsPage() {
  const user = await requireUser();
  const [profile, expeditions] = await Promise.all([getProfile(user.id), listExpeditions(user.id)]);
  if (!profile) redirect("/login");
  const activeIds = new Set(expeditions.filter((item) => item.status === "active").map((item) => item.templateSlug));

  return (
    <div className="space-y-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Expeditions</p>
        <h1 className="mt-2 text-4xl">Choose a mountain worth the weather</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          An expedition is a mission with a road: daily quests, weekly pressure, learning, reflection, and
          real-world action. Starting a new one pauses the current climb.
        </p>
      </header>

      {expeditions.length > 0 && (
        <section>
          <h2 className="mb-4 text-2xl">Your climbs</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {expeditions.map((item) => (
              <li key={item.id}>
                <Link
                  href={`/expeditions/${item.id}`}
                  className="block rounded-xl border border-border bg-card p-5 hover:border-accent/40"
                >
                  <div className="flex items-center justify-between">
                    <p className="font-medium">{item.title}</p>
                    <Badge variant={item.status === "active" ? "default" : "secondary"}>{item.status}</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">{item.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="mb-4 text-2xl">The catalogue</h2>
        <ul className="grid gap-4">
          {EXPEDITION_TEMPLATES.map((template) => (
            <li key={template.slug} className="rounded-xl border border-border bg-card p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {PILLAR_LABEL[template.pillar]}
                  </p>
                  <h3 className="mt-1 font-display text-3xl">{template.title}</h3>
                  <p className="mt-2 max-w-2xl text-sm text-muted-foreground">{template.description}</p>
                  <p className="mt-3 text-sm">{template.whyItMatters}</p>
                </div>
                {activeIds.has(template.slug) ? (
                  <Badge>Active</Badge>
                ) : (
                  <BeginExpeditionButton slug={template.slug} />
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
