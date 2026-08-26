import Link from "next/link";

import { Mark } from "@/components/brand/mark";
import { APP_NAME } from "@/lib/config";
import { cn } from "@/lib/utils";

export function Wordmark({
  href = "/",
  className,
  markClassName,
}: {
  href?: string;
  className?: string;
  markClassName?: string;
}) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2.5 text-foreground", className)}
    >
      <Mark className={cn("size-8", markClassName)} gold />
      <span className="font-display text-xl tracking-[0.16em]">{APP_NAME}</span>
    </Link>
  );
}
