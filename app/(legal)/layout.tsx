import { MarketingShell } from "@/components/marketing/marketing-shell";

export default function LegalLayout({ children }: { children: React.ReactNode }) {
  return <MarketingShell solid>{children}</MarketingShell>;
}
