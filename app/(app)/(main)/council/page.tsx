import Link from "next/link";

import { CouncilForm } from "@/components/council/council-form";
import { requireUser } from "@/lib/data/session";
import { listCouncilSessions } from "@/lib/data/repository";
import { slugForFigureName } from "@/lib/domain/council";
import { formatRelative } from "@/lib/utils";

export const metadata = { title: "Council of Wisdom" };
export const dynamic = "force-dynamic";

export default async function CouncilPage() {
  const user = await requireUser();
  const sessions = await listCouncilSessions(user.id);

  return (
    <div className="mx-auto max-w-3xl space-y-10">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Council of Wisdom</p>
        <h1 className="mt-2 text-4xl">Bring a challenge. Extract a principle. Act.</h1>
        <p className="mt-3 text-muted-foreground">
          Not idol worship. Franklin, Ibn Khaldun, Mandela, Jobs — and the method each used when the
          path was not obvious. Profound, then practical.
        </p>
      </header>
      <CouncilForm />
      <section className="space-y-8">
        <h2 className="text-2xl">Sessions</h2>
        {sessions.length === 0 && (
          <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            Name a real challenge. The council will not flatter you. It will give you a principle and
            a next action.
          </p>
        )}
        {sessions.map((session) => (
          <article key={session.id} className="space-y-5 rounded-xl border border-border bg-card p-6">
            <div>
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                You asked · {formatRelative(session.createdAt)}
              </p>
              <p className="mt-2 font-medium leading-relaxed">{session.challenge}</p>
            </div>
            <ul className="space-y-5">
              {session.response.perspectives.map((item) => {
                const slug = slugForFigureName(item.figure);
                return (
                  <li key={item.figure}>
                    {slug ? (
                      <Link href={`/figures/${slug}`} className="font-display text-2xl hover:text-accent">
                        {item.figure}
                      </Link>
                    ) : (
                      <p className="font-display text-2xl">{item.figure}</p>
                    )}
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.counsel}</p>
                  </li>
                );
              })}
            </ul>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-accent">Shared principles</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {session.response.sharedPrinciples.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <p className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
              <span className="text-accent">Next action. </span>
              {session.response.nextAction}
            </p>
            <p className="text-sm italic text-muted-foreground">{session.response.reflection}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
