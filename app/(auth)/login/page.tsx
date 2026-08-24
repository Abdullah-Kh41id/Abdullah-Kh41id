import Link from "next/link";

import { LoginForm } from "@/app/(auth)/login/login-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Enter" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
  const { redirectTo, error } = await searchParams;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-3xl">Return to the trail</CardTitle>
        <CardDescription>Enter with the same honesty you intend to live.</CardDescription>
      </CardHeader>
      <CardContent>
        {error === "auth_callback_failed" && (
          <p className="mb-4 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
            That sign-in link was invalid or expired. Please enter again.
          </p>
        )}
        <LoginForm redirectTo={redirectTo} />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to the climb?{" "}
          <Link href="/signup" className="font-medium text-accent hover:underline">
            Begin here
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
