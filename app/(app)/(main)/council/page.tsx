import { CouncilForm } from "@/components/council/council-form";
import { requireUser } from "@/lib/data/session";
import { listCouncilSessions } from "@/lib/data/repository";

export const metadata = { title: "Council of Wisdom" };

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
      {sessions.map((session) => (
        <article key={session.id} className="space-y-5 rounded-xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">You asked</p>
          <p className="font-medium">{session.challenge}</p>
          <ul className="space-y-4">
            {session.response.perspectives.map((item) => (
              <li key={item.figure}>
                <p className="font-display text-2xl">{item.figure}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.counsel}</p>
              </li>
            ))}
          </ul>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-accent">Shared principles</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {session.response.sharedPrinciples.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <p className="text-sm">
            <span className="text-accent">Next action. </span>
            {session.response.nextAction}
          </p>
          <p className="text-sm italic text-muted-foreground">{session.response.reflection}</p>
        </article>
      ))}
    </div>
  );
}
