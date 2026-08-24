"use client";

import { useEffect, useActionState } from "react";
import Link from "next/link";

import { signUp, type ActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export function SignupForm() {
  const [state, formAction] = useActionState(signUp, initialState);

  useEffect(() => {
    if (!state?.success) return;
    window.location.assign("/onboarding");
  }, [state]);

  if (state?.needsEmailConfirmation) {
    return (
      <div className="rounded-md border border-border bg-secondary/40 px-4 py-6 text-center">
        <p className="font-medium">Check your email</p>
        <p className="mt-2 text-sm text-muted-foreground">
          Open the confirmation link, then enter to begin the assessment.
        </p>
        <p className="mt-4 text-sm">
          <Link href="/login" className="font-medium text-accent hover:underline">
            Back to enter
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="displayName">What should we call you?</Label>
        <Input id="displayName" name="displayName" placeholder="Your name" required autoFocus />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" minLength={8} required />
      </div>
      {state?.error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">{state.error}</p>
      )}
      <SubmitButton className="mt-2 w-full" pendingText="Creating your record…">
        Begin
      </SubmitButton>
    </form>
  );
}
