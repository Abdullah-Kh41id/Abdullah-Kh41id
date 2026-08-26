import Link from "next/link";

import { Mark } from "@/components/brand/mark";
import { APP_NAME, APP_STEWARD_EMAIL } from "@/lib/config";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5">
            <Mark className="size-7" gold />
            <p className="font-display text-lg tracking-[0.16em] text-foreground">
              {APP_NAME}
            </p>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            A lifelong commitment to growth. Software is the vehicle. The climb
            is yours.
          </p>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Movement</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/manifesto" className="hover:text-foreground">
                Manifesto
              </Link>
            </li>
            <li>
              <Link href="/#pillars" className="hover:text-foreground">
                Three pillars
              </Link>
            </li>
            <li>
              <Link href="/signup" className="hover:text-foreground">
                Begin the climb
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-[0.28em] text-accent">Stewardship</p>
          <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
            <li>
              <Link href="/terms" className="hover:text-foreground">
                Terms
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-foreground">
                Privacy
              </Link>
            </li>
            <li>
              <a href={`mailto:${APP_STEWARD_EMAIL}`} className="hover:text-foreground">
                {APP_STEWARD_EMAIL}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="ridge" />
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-6 text-xs text-stone sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p>
          © {new Date().getFullYear()} {APP_NAME}. Not for everyone.
        </p>
        <p>Deep charcoal. Forest. Gold. The trail, not the feed.</p>
      </div>
    </footer>
  );
}
