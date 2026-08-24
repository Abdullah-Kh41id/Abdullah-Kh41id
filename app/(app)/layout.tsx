import { requireUser } from "@/lib/data/session";
import { ensureProfile, getProfile } from "@/lib/data/repository";

export default async function AppGroupLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const existing = await getProfile(user.id);
  if (!existing) await ensureProfile(user);
  return <>{children}</>;
}
