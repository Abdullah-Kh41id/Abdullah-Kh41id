import { Topbar } from "@/components/dashboard/topbar";
import { BillingSection } from "@/components/settings/billing-section";
import { FollowUpTemplateForm } from "@/components/settings/follow-up-template-form";
import { GlobalFollowUpsToggle } from "@/components/settings/global-follow-ups-toggle";
import { ProfileForm } from "@/components/settings/profile-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const { data: templates } = await supabase
    .from("follow_up_templates")
    .select("*")
    .eq("user_id", user.id)
    .order("day_offset", { ascending: true });

  return (
    <>
      <Topbar
        title="Settings"
        companyName={profile?.company_name ?? "Your business"}
        email={profile?.email ?? user.email ?? ""}
      />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 p-4 sm:p-6">
        <Card id="billing">
          <CardHeader>
            <CardTitle className="text-base">Billing</CardTitle>
            <CardDescription>
              Manage your plan and payment details. Powered by Stripe.
            </CardDescription>
          </CardHeader>
          <CardContent>{profile && <BillingSection profile={profile} />}</CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Business profile</CardTitle>
            <CardDescription>
              Shown to customers on your quotes and follow-up emails.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm
              companyName={profile?.company_name ?? ""}
              contactName={profile?.contact_name ?? null}
              phone={profile?.phone ?? null}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Follow-up automation</CardTitle>
            <CardDescription>
              PlumberQuote AI automatically chases unanswered quotes on Day 2, 5 and 10.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <GlobalFollowUpsToggle initialEnabled={profile?.follow_ups_enabled ?? true} />
            {templates?.map((template) => (
              <FollowUpTemplateForm key={template.id} template={template} />
            ))}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
