import { Wordmark } from "@/components/brand/wordmark";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grain flex min-h-screen flex-col items-center justify-center px-4 py-12">
      <Wordmark className="mb-10" markClassName="size-9" />
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
