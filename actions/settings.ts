"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { createClient } from "@/lib/supabase/server";

export interface ActionState {
  error?: string;
  success?: boolean;
}

const profileSchema = z.object({
  companyName: z.string().min(2, "Business name is required"),
  contactName: z.string().optional(),
  phone: z.string().optional(),
});

export async function updateProfileAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = profileSchema.safeParse({
    companyName: formData.get("companyName"),
    contactName: formData.get("contactName"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  const { error } = await supabase
    .from("profiles")
    .update({
      company_name: parsed.data.companyName,
      contact_name: parsed.data.contactName || null,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/settings");
  return { success: true };
}

export async function toggleGlobalFollowUpsAction(enabled: boolean) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  await supabase
    .from("profiles")
    .update({ follow_ups_enabled: enabled })
    .eq("id", user.id);

  revalidatePath("/dashboard/settings");
  return { success: true };
}

const templateSchema = z.object({
  id: z.string().uuid(),
  subject: z.string().min(2, "Subject is required"),
  message: z.string().min(10, "Message is required"),
  enabled: z.coerce.boolean(),
});

export async function updateFollowUpTemplateAction(
  _prevState: ActionState,
  formData: FormData
): Promise<ActionState> {
  const parsed = templateSchema.safeParse({
    id: formData.get("id"),
    subject: formData.get("subject"),
    message: formData.get("message"),
    enabled: formData.get("enabled") === "on",
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "You must be signed in" };

  const { error } = await supabase
    .from("follow_up_templates")
    .update({
      subject: parsed.data.subject,
      message: parsed.data.message,
      enabled: parsed.data.enabled,
    })
    .eq("id", parsed.data.id)
    .eq("user_id", user.id);

  if (error) return { error: error.message };

  revalidatePath("/dashboard/settings");
  return { success: true };
}
