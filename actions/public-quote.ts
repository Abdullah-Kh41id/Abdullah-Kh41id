"use server";

import { revalidatePath } from "next/cache";

import { createClient } from "@/lib/supabase/server";

export async function recordQuoteViewAction(token: string) {
  const supabase = await createClient();
  await supabase.rpc("record_quote_view", { p_token: token });
}

export async function respondToQuoteAction(
  token: string,
  response: "accepted" | "declined"
) {
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("respond_to_quote", {
    p_token: token,
    p_response: response,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/q/${token}`);
  return { status: data };
}
