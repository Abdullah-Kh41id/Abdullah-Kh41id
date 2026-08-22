"use client";

import { useEffect, useActionState } from "react";

import { signIn, type ActionState } from "@/actions/auth";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

function safeRedirectPath(path: string | undefined) {
  if (!path || !path.startsWith("/") || path.startsWith("//")) {
    return "/dashboard";
  }
  return path;
}

export function LoginForm({ redirectTo }: { redirectTo?: string }) {
  const [state, formAction] = useActionState(signIn, initialState);

  useEffect(() => {
    if (!state?.success) return;
    // Full document navigation — not router.push — so the auth cookies
    // set by the Server Action are definitely sent on the next request.
    // useActionState + redirect() was causing the browser to fetch() the
    // HTML dashboard/login page and JSON.parse it.
    window.location.assign(safeRedirectPath(redirectTo));
  }, [state, redirectTo]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input type="hidden" name="redirectTo" value={redirectTo ?? ""} />
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="you@business.com" required autoFocus />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input id="password" name="password" type="password" placeholder="••••••••" required />
      </div>
      {state?.error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}
      <SubmitButton className="mt-2 w-full" pendingText="Logging in…">
        Log in
      </SubmitButton>
    </form>
  );
}
