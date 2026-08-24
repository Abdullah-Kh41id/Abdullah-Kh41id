import Link from "next/link";

import { Mark } from "@/components/brand/mark";
import { APP_NAME } from "@/lib/config";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Link href="/" className="mb-10 flex items-center gap-2.5">
        <Mark className="size-9 text-accent" gold />
        <span className="font-display text-2xl tracking-[0.16em]">{APP_NAME}</span>
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
