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

  if (!isSupabaseConfigured()) {
    const result = await registerLocalUser(parsed.data);
    if ("error" in result) return { error: result.error };
    await setLocalSession(result.user.id);
    revalidatePath("/", "layout");
    return { success: true };
  }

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
    if (error) return { error: describeAuthNetworkError(error) };
    revalidatePath("/", "layout");
    if (!data.session) return { needsEmailConfirmation: true };
    return { success: true };
  } catch (error) {
    return { error: describeAuthNetworkError(error) };
  }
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

  if (!isSupabaseConfigured()) {
    const result = await authenticateLocalUser(parsed.data);
    if ("error" in result) return { error: result.error };
    await setLocalSession(result.user.id);
    revalidatePath("/", "layout");
    return { success: true };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });
    if (error) {
      const message = describeAuthNetworkError(error);
      if (message === error.message) return { error: "Incorrect email or password" };
      return { error: message };
    }
    if (!data.session) return { error: "Could not start a session. Please try again." };
    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    return { error: describeAuthNetworkError(error) };
  }
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  } else {
    await clearLocalSession();
  }
  redirect("/");
}
