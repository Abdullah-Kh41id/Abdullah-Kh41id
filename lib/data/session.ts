import { cookies } from "next/headers";
import { redirect } from "next/navigation";

import { isSupabaseConfigured, SESSION_COOKIE } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { hashPassword, readOnly, withStore } from "@/lib/data/local-store";
import type { Profile } from "@/lib/domain/types";
import { newId } from "@/lib/utils";

export interface SessionUser {
  id: string;
  email: string;
}

export async function setLocalSession(userId: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, userId, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 90,
  });
}

export async function clearLocalSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (isSupabaseConfigured()) {
    try {
      const supabase = await createClient();
      const { data } = await supabase.auth.getUser();
      if (data.user?.email) {
        return { id: data.user.id, email: data.user.email };
      }
    } catch {
      // Fall through to the local expedition session.
    }
  }

  const cookieStore = await cookies();
  const id = cookieStore.get(SESSION_COOKIE)?.value;
  if (!id) return null;
  const profile = await readOnly((store) => store.profiles.find((item) => item.id === id) ?? null);
  if (!profile) return null;
  return { id: profile.id, email: profile.email };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return user;
}

function blankProfile(input: {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string | null;
}): Profile {
  const now = new Date().toISOString();
  return {
    id: input.id,
    email: input.email,
    passwordHash: input.passwordHash,
    displayName: input.displayName,
    ageRange: null,
    location: null,
    profession: null,
    faith: null,
    onboardingCompletedAt: null,
    currentExpeditionId: null,
    characterTitle: null,
    characterSummary: null,
    strengths: [],
    weaknesses: [],
    priorities: [],
    growthMap: null,
    recommendedBrotherhoodSlug: null,
    momentum: 0,
    mindScore: 40,
    bodyScore: 40,
    spiritScore: 40,
    streakDays: 0,
    lastActiveDate: null,
    createdAt: now,
    updatedAt: now,
  };
}

export async function registerLocalUser(input: {
  email: string;
  password: string;
  displayName: string;
}): Promise<{ user: SessionUser } | { error: string }> {
  const email = input.email.trim().toLowerCase();
  return withStore((store) => {
    if (store.profiles.some((item) => item.email === email)) {
      return { error: "An account with that email already exists." };
    }
    const profile = blankProfile({
      id: newId(),
      email,
      displayName: input.displayName.trim() || email.split("@")[0],
      passwordHash: hashPassword(input.password),
    });
    store.profiles.push(profile);
    return { user: { id: profile.id, email: profile.email } };
  });
}

export async function authenticateLocalUser(input: {
  email: string;
  password: string;
}): Promise<{ user: SessionUser } | { error: string }> {
  const email = input.email.trim().toLowerCase();
  const profile = await readOnly(
    (store) => store.profiles.find((item) => item.email === email) ?? null
  );
  if (!profile || !profile.passwordHash) {
    return { error: "Incorrect email or password" };
  }
  if (profile.passwordHash !== hashPassword(input.password)) {
    return { error: "Incorrect email or password" };
  }
  return { user: { id: profile.id, email: profile.email } };
}
