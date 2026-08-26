import { MentorComposer } from "@/components/mentor/composer";
import { requireUser } from "@/lib/data/session";
import { getExpedition, getProfile, listMentorMessages } from "@/lib/data/repository";
import { pairMentorThread, parseMentorReply } from "@/lib/domain/mentor";
import { formatRelative } from "@/lib/utils";

export const metadata = { title: "Mentor" };
export const dynamic = "force-dynamic";

export default async function MentorPage() {
  const user = await requireUser();
  const [profile, messages] = await Promise.all([getProfile(user.id), listMentorMessages(user.id)]);
  const expedition = profile?.currentExpeditionId
    ? await getExpedition(user.id, profile.currentExpeditionId)
    : null;
  const pairs = pairMentorThread(messages).reverse();

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <header>
        <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Mentor</p>
        <h1 className="mt-2 text-4xl">Not a chatbot. A standard.</h1>
        <p className="mt-3 text-muted-foreground">
          Wise, calm, practical, honest. Bring a real difficulty. Leave with a next action and no
          permission to stall.
        </p>
      </header>

      {profile && (
        <aside className="rounded-xl border border-accent/20 bg-accent/5 px-5 py-4 text-sm">
          <p className="font-medium">
            {profile.displayName}
            {profile.characterTitle ? ` · ${profile.characterTitle}` : ""}
          </p>
          <p className="mt-1 text-muted-foreground">
            {expedition
              ? `Expedition: ${expedition.title}`
              : "No expedition chosen yet. The mentor will still hold you to the next hour of work."}
          </p>
          {profile.priorities[0] && (
            <p className="mt-2 text-muted-foreground">Priority: {profile.priorities[0]}</p>
          )}
        </aside>
      )}

      <MentorComposer />

      <section className="space-y-6">
        <h2 className="text-2xl">Counsel</h2>
        {pairs.length === 0 && (
          <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            {profile?.displayName}, say what is actually in the way. This is not a conversation for
            its own sake.
          </p>
        )}
        {pairs.map(({ user: asked, mentor }) => {
          const reply = mentor ? parseMentorReply(mentor.content) : null;
          return (
            <article key={asked.id} className="space-y-4 rounded-xl border border-border bg-card p-5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                You brought · {formatRelative(asked.createdAt)}
              </p>
              <p className="text-sm leading-relaxed">{asked.content}</p>
              {reply && (
                <>
                  <div className="border-t border-border/70 pt-4">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-accent">Mentor</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {reply.counsel}
                    </p>
                  </div>
                  <p className="rounded-lg border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
                    <span className="text-accent">Next action. </span>
                    {reply.nextAction}
                  </p>
                </>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
