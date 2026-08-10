"use client";

import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";

import { updateFollowUpTemplateAction, type ActionState } from "@/actions/settings";
import { SubmitButton } from "@/components/submit-button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import type { FollowUpTemplate } from "@/types/database";

const initialState: ActionState = {};

export function FollowUpTemplateForm({ template }: { template: FollowUpTemplate }) {
  const [state, formAction] = useActionState(updateFollowUpTemplateAction, initialState);
  const [enabled, setEnabled] = useState(template.enabled);

  useEffect(() => {
    if (state?.success) toast.success(`Day ${template.day_offset} template saved`);
    if (state?.error) toast.error(state.error);
  }, [state, template.day_offset]);

  return (
    <form action={formAction} className="flex flex-col gap-4 rounded-lg border border-border p-4">
      <input type="hidden" name="id" value={template.id} />
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold">Day {template.day_offset} follow-up</p>
          <p className="text-xs text-muted-foreground">
            Sent automatically {template.day_offset} days after a quote goes out.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Switch
            id={`enabled-${template.id}`}
            name="enabled"
            checked={enabled}
            onCheckedChange={setEnabled}
          />
          <Label htmlFor={`enabled-${template.id}`} className="text-xs text-muted-foreground">
            {enabled ? "On" : "Off"}
          </Label>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`subject-${template.id}`}>Email subject</Label>
        <Input id={`subject-${template.id}`} name="subject" defaultValue={template.subject} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor={`message-${template.id}`}>Message</Label>
        <Textarea
          id={`message-${template.id}`}
          name="message"
          defaultValue={template.message}
          rows={6}
        />
        <p className="text-xs text-muted-foreground">
          Available variables: {"{{customer_name}}"}, {"{{job_description}}"}, {"{{quote_number}}"},{" "}
          {"{{total_cost}}"}, {"{{sent_date}}"}, {"{{company_name}}"}
        </p>
      </div>

      <SubmitButton className="self-start" size="sm" pendingText="Saving…">
        Save template
      </SubmitButton>
    </form>
  );
}
