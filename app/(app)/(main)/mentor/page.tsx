import { MentorComposer } from "@/components/mentor/composer";
import { requireUser } from "@/lib/data/session";
import { getProfile, listMentorMessages } from "@/lib/data/repository";

export const metadata = { title: "Mentor" };

export default async function MentorPage() {
  const user = await requireUser();
  const [profile, messages] = await Promise.all([getProfile(user.id), listMentorMessages(user.id)]);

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
      <div className="space-y-4">
        {messages.length === 0 && (
          <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
            {profile?.displayName}, say what is actually in the way.
          </p>
        )}
        {messages.map((item) => (
          <article
            key={item.id}
            className={
              item.role === "mentor"
                ? "rounded-xl border border-accent/20 bg-accent/5 p-5"
                : "rounded-xl border border-border bg-card p-5"
            }
          >
            <p className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
              {item.role === "mentor" ? "Mentor" : profile?.displayName ?? "You"}
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{item.content}</p>
          </article>
        ))}
      </div>
      <MentorComposer />
    </div>
  );
}
