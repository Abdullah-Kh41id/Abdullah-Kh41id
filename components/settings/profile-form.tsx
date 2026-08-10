"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";

import { updateProfileAction, type ActionState } from "@/actions/settings";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const initialState: ActionState = {};

export function ProfileForm({
  companyName,
  contactName,
  phone,
}: {
  companyName: string;
  contactName: string | null;
  phone: string | null;
}) {
  const [state, formAction] = useActionState(updateProfileAction, initialState);

  useEffect(() => {
    if (state?.success) toast.success("Business profile updated");
    if (state?.error) toast.error(state.error);
  }, [state]);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="companyName">Business name</Label>
        <Input id="companyName" name="companyName" defaultValue={companyName} required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="contactName">Contact name</Label>
        <Input id="contactName" name="contactName" defaultValue={contactName ?? ""} />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="phone">Phone</Label>
        <Input id="phone" name="phone" defaultValue={phone ?? ""} />
      </div>
      <SubmitButton className="self-start" pendingText="Saving…">
        Save changes
      </SubmitButton>
    </form>
  );
}
