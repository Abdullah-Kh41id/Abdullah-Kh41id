import { Badge } from "@/components/ui/badge";
import type { QuoteStatus } from "@/types/database";

const STATUS_CONFIG: Record<
  QuoteStatus,
  { label: string; variant: "secondary" | "default" | "success" | "destructive" }
> = {
  draft: { label: "Draft", variant: "secondary" },
  sent: { label: "Sent", variant: "default" },
  accepted: { label: "Accepted", variant: "success" },
  declined: { label: "Declined", variant: "destructive" },
};

export function StatusBadge({ status }: { status: QuoteStatus }) {
  const config = STATUS_CONFIG[status];
  return <Badge variant={config.variant}>{config.label}</Badge>;
}
