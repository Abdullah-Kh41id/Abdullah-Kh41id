"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { describeAuthNetworkError } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export interface ActionState {
  error?: string;
  success?: boolean;
  needsEmailConfirmation?: boolean;
}

function getAppOrigin() {
  return (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(
    /\/$/,
    ""
  );
}

const signUpSchema = z.object({
  companyName: z.string().min(2, "Business name is required"),
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export async function signUp(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = signUpSchema.safeParse({
    companyName: formData.get("companyName"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signUp({
      email: parsed.data.email,
      password: parsed.data.password,
      options: {
        data: { company_name: parsed.data.companyName },
        emailRedirectTo: `${getAppOrigin()}/auth/callback`,
      },
    });

    if (error) {
      return { error: describeAuthNetworkError(error) };
    }

    revalidatePath("/", "layout");

    // Supabase "Confirm email" is on by default: signUp succeeds but no
    // session is created until the user clicks the email link. Redirecting
    // to /dashboard in that case (via a Server Action fetch) is what made
    // the browser try to JSON.parse the HTML login page.
    if (!data.session) {
      return { needsEmailConfirmation: true };
    }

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

  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      const message = describeAuthNetworkError(error);
      if (message === error.message) {
        return { error: "Incorrect email or password" };
      }
      return { error: message };
    }

    if (!data.session) {
      return { error: "Could not start a session. Please try again." };
    }

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error) {
    return { error: describeAuthNetworkError(error) };
  }
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
