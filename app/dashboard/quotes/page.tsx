import Link from "next/link";
import { FileText, Plus } from "lucide-react";

import { Topbar } from "@/components/dashboard/topbar";
import { StatusBadge } from "@/components/quotes/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatCurrency, formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { QuoteStatus } from "@/types/database";

const TABS: { label: string; value: QuoteStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "Draft", value: "draft" },
  { label: "Sent", value: "sent" },
  { label: "Accepted", value: "accepted" },
  { label: "Declined", value: "declined" },
];

export default async function QuotesPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeStatus = (status as QuoteStatus | undefined) ?? "all";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_name, email")
    .eq("id", user?.id ?? "")
    .single();

  let query = supabase
    .from("quotes")
    .select("id, status, total_cost, created_at, quote_number, job_description, customers(customer_name)")
    .eq("user_id", user?.id ?? "")
    .order("created_at", { ascending: false });

  if (activeStatus !== "all") {
    query = query.eq("status", activeStatus);
  }

  const { data: quotes } = await query;

  return (
    <>
      <Topbar
        title="Quotes"
        companyName={profile?.company_name ?? "Your business"}
        email={profile?.email ?? user?.email ?? ""}
      />
      <main className="flex-1 space-y-4 p-4 sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-1 overflow-x-auto rounded-lg bg-muted p-1">
            {TABS.map((tab) => (
              <Link
                key={tab.value}
                href={tab.value === "all" ? "/dashboard/quotes" : `/dashboard/quotes?status=${tab.value}`}
                className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  activeStatus === tab.value
                    ? "bg-background text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {tab.label}
              </Link>
            ))}
          </div>
          <Button asChild className="hidden gap-2 sm:inline-flex">
            <Link href="/dashboard/quotes/new">
              <Plus className="size-4" />
              New Quote
            </Link>
          </Button>
        </div>

        <Card>
          <CardContent className="p-0">
            {!quotes || quotes.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <FileText className="size-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">No quotes here yet.</p>
                <Button asChild>
                  <Link href="/dashboard/quotes/new">Create a quote</Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {quotes.map((quote) => (
                  <li key={quote.id}>
                    <Link
                      href={`/dashboard/quotes/${quote.id}`}
                      className="flex items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-accent/40 sm:px-6"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {(quote.customers as unknown as { customer_name: string } | null)
                            ?.customer_name ?? "Customer"}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {quote.quote_number} &middot; {formatDate(quote.created_at)}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="text-sm font-medium">
                          {formatCurrency(Number(quote.total_cost))}
                        </span>
                        <StatusBadge status={quote.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
