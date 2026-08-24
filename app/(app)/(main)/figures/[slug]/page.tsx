import { notFound } from "next/navigation";
import Link from "next/link";

import { getFigure } from "@/lib/domain/figures";

export default async function FigurePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const figure = getFigure(slug);
  if (!figure) notFound();

  return (
    <article className="mx-auto max-w-2xl space-y-10">
      <header>
        <Link href="/figures" className="text-sm text-accent hover:underline">
          Library
        </Link>
        <p className="mt-4 text-[11px] uppercase tracking-[0.28em] text-muted-foreground">{figure.era}</p>
        <h1 className="mt-2 text-5xl">{figure.name}</h1>
        <p className="mt-2 text-xl text-accent">{figure.epithet}</p>
      </header>
      <section>
        <h2 className="text-2xl">Biography</h2>
        <p className="mt-3 leading-relaxed text-muted-foreground">{figure.biography}</p>
      </section>
      <section>
        <h2 className="text-2xl">Principles</h2>
        <ul className="mt-4 space-y-4">
          {figure.principles.map((item) => (
            <li key={item.title}>
              <p className="font-medium">{item.title}</p>
              <p className="mt-1 text-sm text-muted-foreground">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl">Lessons</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {figure.lessons.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl">Mistakes</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {figure.mistakes.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="text-2xl">Challenges they carried</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-muted-foreground">
          {figure.challenges.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </section>
      <section className="rounded-xl border border-accent/30 bg-accent/5 p-6">
        <h2 className="text-2xl">Decision framework</h2>
        <p className="mt-2 font-medium">{figure.framework.title}</p>
        <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm">
          {figure.framework.steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
        <p className="mt-5 text-sm italic">{figure.extractPrompt}</p>
      </section>
    </article>
  );
}
