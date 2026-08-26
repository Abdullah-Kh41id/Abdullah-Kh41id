import { cn } from "@/lib/utils";

export function Mark({ className, gold = false }: { className?: string; gold?: boolean }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("size-8", className)}
      aria-hidden="true"
      fill="none"
    >
      <circle
        cx="24"
        cy="24"
        r="18.5"
        className={gold ? "stroke-accent" : "stroke-current"}
        strokeWidth="1.4"
      />
      <path
        d="M24 7.5 L24 12.5 M24 35.5 L24 40.5 M7.5 24 L12.5 24 M35.5 24 L40.5 24"
        className={gold ? "stroke-accent" : "stroke-current"}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M14 30 L24 16 L34 30 L24 26 Z"
        className={gold ? "fill-accent" : "fill-current"}
        opacity="0.92"
      />
      <circle cx="24" cy="25.2" r="1.6" className="fill-background" />
    </svg>
  );
}

export function MountainSilhouette({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 1200 280" className={cn("w-full", className)} preserveAspectRatio="none" aria-hidden>
      <path
        d="M0 280 L0 180 L140 110 L220 150 L360 40 L470 130 L580 70 L720 160 L840 90 L980 170 L1100 120 L1200 160 L1200 280 Z"
        className="fill-primary/20"
      />
      <path
        d="M0 280 L0 210 L90 170 L200 210 L310 120 L430 190 L560 140 L690 200 L820 150 L940 210 L1080 170 L1200 200 L1200 280 Z"
        className="fill-background"
      />
    </svg>
  );
}
