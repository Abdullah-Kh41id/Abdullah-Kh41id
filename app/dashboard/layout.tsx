import { redirect } from "next/navigation";

import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { TrialBanner } from "@/components/dashboard/trial-banner";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  return (
    <div className="flex min-h-screen">
      <DashboardNav />
      <div className="flex min-w-0 flex-1 flex-col pb-16 md:pb-0">
        {profile && <TrialBanner profile={profile} />}
        {children}
      </div>
      <MobileNav />
    </div>
  );
}
