"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { isSupabaseConfigured } from "@/lib/config";
import { describeAuthNetworkError } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";
import {
  authenticateLocalUser,
  clearLocalSession,
  registerLocalUser,
  setLocalSession,
} from "@/lib/data/session";

export interface ActionState {
  error?: string;
  success?: boolean;
  needsEmailConfirmation?: boolean;
}

function getAppOrigin() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

async function beginLocally(input: {
  displayName: string;
  email: string;
  password: string;
}): Promise<ActionState> {
  const existing = await authenticateLocalUser(input);
  if ("user" in existing) {
    await setLocalSession(existing.user.id);
    revalidatePath("/", "layout");
    return { success: true };
  }
  const created = await registerLocalUser(input);
  if ("error" in created) return { error: created.error };
  await setLocalSession(created.user.id);
  revalidatePath("/", "layout");
  return { success: true };
}

const signUpSchema = z.object({
  displayName: z.string().min(2, "A name is required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function signUp(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    displayName: formData.get("displayName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          data: { display_name: parsed.data.displayName },
          emailRedirectTo: `${getAppOrigin()}/auth/callback`,
        },
      });
      if (!error && data.session) {
        revalidatePath("/", "layout");
        return { success: true };
      }
      console.warn(
        "[auth] Supabase signup did not start a session; continuing locally.",
        error?.message
      );
    } catch (error) {
      console.warn("[auth] Supabase signup failed; continuing locally.", describeAuthNetworkError(error));
    }
  }

  return beginLocally(parsed.data);
}

const signInSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

export async function signIn(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });
      if (!error && data.session) {
        revalidatePath("/", "layout");
        return { success: true };
      }
    } catch (error) {
      console.warn("[auth] Supabase sign-in failed; trying local record.", describeAuthNetworkError(error));
    }
  }

  const local = await authenticateLocalUser(parsed.data);
  if ("error" in local) return { error: local.error };
  await setLocalSession(local.user.id);
  revalidatePath("/", "layout");
  return { success: true };
}

export async function signOut() {
  await clearLocalSession();
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      await supabase.auth.signOut();
    } catch {
      // Local session is already cleared.
    }
  }
  redirect("/");
}
