import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/types/database";

export interface CustomerInput {
  name: string;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
}

/**
 * Finds an existing customer by email (or phone, as a fallback) for this
 * user, or creates a new one. Keeps the customer list de-duplicated
 * without exposing any CRM-style "manage customers" UI to the plumber.
 */
export async function findOrCreateCustomer(
  supabase: SupabaseClient<Database>,
  userId: string,
  input: CustomerInput
) {
  const trimmedEmail = input.email?.trim() || null;
  const trimmedPhone = input.phone?.trim() || null;

  if (trimmedEmail) {
    const { data: existing } = await supabase
      .from("customers")
      .select("*")
      .eq("user_id", userId)
      .eq("email", trimmedEmail)
      .maybeSingle();

    if (existing) {
      const { data: updated } = await supabase
        .from("customers")
        .update({
          customer_name: input.name,
          phone: trimmedPhone ?? existing.phone,
          address: input.address?.trim() || existing.address,
        })
        .eq("id", existing.id)
        .select("*")
        .single();

      return updated ?? existing;
    }
  }

  const { data: created, error } = await supabase
    .from("customers")
    .insert({
      user_id: userId,
      customer_name: input.name,
      email: trimmedEmail,
      phone: trimmedPhone,
      address: input.address?.trim() || null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return created;
}
