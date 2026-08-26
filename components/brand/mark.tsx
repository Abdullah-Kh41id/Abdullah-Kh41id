import { cn } from "@/lib/utils";

export function Mark({ className, gold = false }: { className?: string; gold?: boolean }) {
  const stroke = gold ? "stroke-accent" : "stroke-current";
  const fill = gold ? "fill-accent" : "fill-current";

  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("size-8", className)}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="24" cy="24" r="18.75" className={stroke} strokeWidth="1.15" />
      <circle cx="24" cy="24" r="14.5" className={stroke} strokeWidth="0.6" opacity="0.45" />
      <path
        d="M24 5.8 L24 10.6 M24 37.4 L24 42.2 M5.8 24 L10.6 24 M37.4 24 L42.2 24"
        className={stroke}
        strokeWidth="1.15"
        strokeLinecap="round"
      />
      <path
        d="M12.2 12.2 L15.2 15.2 M32.8 15.2 L35.8 12.2 M12.2 35.8 L15.2 32.8 M32.8 32.8 L35.8 35.8"
        className={stroke}
        strokeWidth="0.8"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path d="M24 11.5 L27.4 24 L24 33.5 L20.6 24 Z" className={fill} opacity="0.95" />
      <circle cx="24" cy="24" r="1.45" className="fill-background" />
    </svg>
  );
}

export function CompassRose({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      className={cn("text-accent", className)}
      aria-hidden="true"
      fill="none"
    >
      <circle cx="80" cy="80" r="74" className="stroke-current" strokeWidth="0.8" opacity="0.35" />
      <circle cx="80" cy="80" r="58" className="stroke-current" strokeWidth="0.6" opacity="0.25" />
      <circle cx="80" cy="80" r="18" className="stroke-current" strokeWidth="0.6" opacity="0.4" />
      <path
        d="M80 6 L80 22 M80 138 L80 154 M6 80 L22 80 M138 80 L154 80"
        className="stroke-current"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M80 28 L92 80 L80 132 L68 80 Z" className="fill-current" opacity="0.9" />
      <path d="M28 80 L80 68 L132 80 L80 92 Z" className="fill-current" opacity="0.28" />
      <circle cx="80" cy="80" r="3.2" className="fill-background" />
    </svg>
  );
}

export function MountainSilhouette({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1200 280"
      className={cn("w-full", className)}
      preserveAspectRatio="none"
      aria-hidden
    >
      <path
        d="M0 280 L0 168 L120 108 L210 148 L340 36 L470 128 L590 62 L730 158 L850 84 L990 164 L1110 112 L1200 148 L1200 280 Z"
        className="fill-primary/18"
      />
      <path
        d="M340 36 L362 78 L340 70 L318 82 Z"
        className="fill-foreground/25"
      />
      <path
        d="M0 280 L0 208 L95 168 L205 208 L318 118 L438 188 L560 136 L690 198 L820 146 L945 208 L1085 166 L1200 198 L1200 280 Z"
        className="fill-background"
      />
    </svg>
  );
}

export function Ridge({ className }: { className?: string }) {
  return <div className={cn("ridge", className)} aria-hidden />;
}
