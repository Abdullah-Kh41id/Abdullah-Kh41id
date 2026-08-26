import Link from "next/link";

import { SignupForm } from "@/app/(auth)/signup/signup-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata = { title: "Begin" };

export default function SignupPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-display text-3xl">Begin the climb</CardTitle>
        <CardDescription>
          Create an account, then complete the assessment. No coins. No theatre. A record of the work.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <SignupForm />
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Already on the trail?{" "}
          <Link href="/login" className="font-medium text-accent hover:underline">
            Enter
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
