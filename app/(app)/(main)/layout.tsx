import { redirect } from "next/navigation";

import { AppSidebar, MobileNav } from "@/components/app/nav";
import { requireUser } from "@/lib/data/session";
import { getProfile } from "@/lib/data/repository";

export default async function MainLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const profile = await getProfile(user.id);
  if (!profile) redirect("/login");
  if (!profile.onboardingCompletedAt) redirect("/onboarding");

  return (
    <div className="flex min-h-screen">
      <AppSidebar name={profile.displayName} momentum={profile.momentum} />
      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        <div className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8">{children}</div>
      </div>
      <MobileNav />
    </div>
  );
}
