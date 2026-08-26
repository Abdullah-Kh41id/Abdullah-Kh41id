import { notFound } from "next/navigation";
import { Wrench } from "lucide-react";

import { PublicQuoteActions } from "@/components/quotes/public-quote-actions";
import { RecordQuoteView } from "@/components/quotes/record-quote-view";
import { StatusBadge } from "@/components/quotes/status-badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { APP_NAME } from "@/lib/config";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency, formatDate } from "@/lib/utils";

export default async function PublicQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ intent?: string }>;
}) {
  const { token } = await params;
  const { intent } = await searchParams;
  const supabase = await createClient();

  const { data, error } = await supabase.rpc("get_quote_by_token", {
    p_token: token,
  });

  const quote = data?.[0];

  if (error || !quote) {
    notFound();
  }

  return (
    <div className="flex min-h-screen flex-col items-center bg-secondary/30 px-4 py-10 sm:py-16">
      <RecordQuoteView token={token} />
      <div className="flex w-full max-w-xl flex-col gap-6">
        <div className="flex items-center justify-center gap-2 text-lg font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Wrench className="size-4" />
          </span>
          {quote.company_name}
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Quote {quote.quote_number}</p>
              <p className="text-xs text-muted-foreground">
                Sent {quote.sent_at ? formatDate(quote.sent_at) : formatDate(quote.created_at)}
              </p>
            </div>
            <StatusBadge status={quote.status} />
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Prepared for</p>
              <p className="text-lg font-semibold">{quote.customer_name}</p>
              {quote.customer_address && (
                <p className="text-sm text-muted-foreground">{quote.customer_address}</p>
              )}
            </div>

            <div>
              <p className="text-sm font-medium text-muted-foreground">Job details</p>
              <p className="mt-1 text-foreground">
                {quote.ai_summary || quote.job_description}
              </p>
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Labour</span>
                <span>{formatCurrency(Number(quote.labour_cost))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Materials</span>
                <span>{formatCurrency(Number(quote.material_cost))}</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatCurrency(Number(quote.total_cost))}</span>
              </div>
            </div>

            <PublicQuoteActions
              token={token}
              initialStatus={quote.status}
              intent={intent === "accept" || intent === "decline" ? intent : undefined}
            />
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Powered by {APP_NAME}
        </p>
      </div>
    </div>
  );
}
