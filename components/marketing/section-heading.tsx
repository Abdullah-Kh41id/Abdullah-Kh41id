import { Eyebrow } from "@/components/brand/eyebrow";
import { cn } from "@/lib/utils";

export function SectionHeading({
  kicker,
  title,
  lede,
  align = "center",
}: {
  kicker: string;
  title: string;
  lede?: string;
  align?: "center" | "left";
}) {
  return (
    <div className={cn(align === "center" && "mx-auto max-w-2xl text-center")}>
      <Eyebrow>{kicker}</Eyebrow>
      <h2 className="mt-3 text-4xl text-balance sm:text-5xl">{title}</h2>
      {lede ? (
        <p className="mt-4 text-[17px] leading-relaxed text-muted-foreground">{lede}</p>
      ) : null}
    </div>
  );
}
