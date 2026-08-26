import { Eyebrow } from "@/components/brand/eyebrow";
import { APP_NAME, APP_STEWARD_EMAIL } from "@/lib/config";
import { cn } from "@/lib/utils";

export function LegalDoc({
  kicker = "Stewardship",
  title,
  lede,
  children,
}: {
  kicker?: string;
  title: string;
  lede: string;
  children: React.ReactNode;
}) {
  return (
    <article className="mx-auto max-w-[40rem] px-4 py-16 sm:px-6 sm:py-24">
      <Eyebrow>{kicker}</Eyebrow>
      <h1 className="mt-3 text-4xl sm:text-5xl">{title}</h1>
      <p className="mt-4 text-sm leading-relaxed text-stone">{lede}</p>
      <div className={cn("legal-prose mt-10")}>{children}</div>
    </article>
  );
}

export function LegalContact() {
  return (
    <p>
      Questions:{" "}
      <a href={`mailto:${APP_STEWARD_EMAIL}`}>{APP_STEWARD_EMAIL}</a>. The
      steward of {APP_NAME} will answer as a human.
    </p>
  );
}
