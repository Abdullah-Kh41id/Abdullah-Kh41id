import { OnboardingFlow } from "@/components/onboarding/onboarding-flow";
import { requireUser } from "@/lib/data/session";
import { getProfile } from "@/lib/data/repository";
import { redirect } from "next/navigation";

export const metadata = { title: "Assessment" };

export default async function OnboardingPage() {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (profile?.onboardingCompletedAt) redirect("/dashboard");
  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-12">
      <OnboardingFlow defaultName={profile?.displayName ?? ""} />
    </div>
  );
}
