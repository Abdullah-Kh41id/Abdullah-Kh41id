import Link from "next/link";
import { format, subMonths } from "date-fns";
import { CheckCircle2, Clock, FileText, Plus, TrendingUp } from "lucide-react";

import { QuotesChart, type QuotesChartDatum } from "@/components/dashboard/quotes-chart";
import { MetricCard } from "@/components/dashboard/metric-card";
import { Topbar } from "@/components/dashboard/topbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/quotes/status-badge";
import { formatCurrency, formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_name, email")
    .eq("id", user.id)
    .single();

  const sixMonthsAgo = subMonths(new Date(), 6).toISOString();

  const { data: quotes } = await supabase
    .from("quotes")
    .select("id, status, total_cost, created_at, quote_number, customers(customer_name)")
    .eq("user_id", user.id)
    .gte("created_at", sixMonthsAgo)
    .order("created_at", { ascending: false });

  const allQuotes = quotes ?? [];

  const sentCount = allQuotes.filter((q) => q.status !== "draft").length;
  const acceptedCount = allQuotes.filter((q) => q.status === "accepted").length;
  const declinedCount = allQuotes.filter((q) => q.status === "declined").length;
  const pendingCount = allQuotes.filter((q) => q.status === "sent").length;
  const respondedCount = acceptedCount + declinedCount;
  const conversionRate =
    respondedCount > 0 ? Math.round((acceptedCount / respondedCount) * 100) : 0;

  const wonValue = allQuotes
    .filter((q) => q.status === "accepted")
    .reduce((sum, q) => sum + Number(q.total_cost ?? 0), 0);

  const chartBuckets = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const label = format(subMonths(new Date(), i), "MMM");
    chartBuckets.set(label, 0);
  }
  for (const quote of allQuotes) {
    const label = format(new Date(quote.created_at), "MMM");
    if (chartBuckets.has(label)) {
      chartBuckets.set(label, (chartBuckets.get(label) ?? 0) + 1);
    }
  }
  const chartData: QuotesChartDatum[] = Array.from(chartBuckets.entries()).map(
    ([label, count]) => ({ label, quotes: count })
  );

  const recentQuotes = allQuotes.slice(0, 5);

  return (
    <>
      <Topbar
        title="Dashboard"
        companyName={profile?.company_name ?? "Your business"}
        email={profile?.email ?? user.email ?? ""}
      />
      <main className="flex-1 space-y-6 p-4 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-semibold">
              Welcome back{profile?.company_name ? `, ${profile.company_name}` : ""}
            </h2>
            <p className="text-sm text-muted-foreground">
              Here&apos;s how your quotes are performing.
            </p>
          </div>
          <Button asChild size="lg" className="gap-2">
            <Link href="/dashboard/quotes/new">
              <Plus className="size-4" />
              New Quote
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <MetricCard label="Quotes Sent" value={String(sentCount)} icon={FileText} accent="primary" />
          <MetricCard label="Quotes Accepted" value={String(acceptedCount)} icon={CheckCircle2} accent="success" />
          <MetricCard label="Quotes Pending" value={String(pendingCount)} icon={Clock} />
          <MetricCard label="Conversion Rate" value={`${conversionRate}%`} icon={TrendingUp} accent="primary" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle className="text-base">Quotes created (last 6 months)</CardTitle>
            </CardHeader>
            <CardContent>
              <QuotesChart data={chartData} />
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Won job value</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <p className="text-3xl font-bold tracking-tight">
                {formatCurrency(wonValue)}
              </p>
              <p className="text-sm text-muted-foreground">
                Total value of accepted quotes in the last 6 months.
              </p>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Recent quotes</CardTitle>
            <Link href="/dashboard/quotes" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          </CardHeader>
          <CardContent>
            {recentQuotes.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-10 text-center">
                <FileText className="size-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">
                  No quotes yet. Create your first quote to get started.
                </p>
                <Button asChild>
                  <Link href="/dashboard/quotes/new">Create your first quote</Link>
                </Button>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {recentQuotes.map((quote) => (
                  <li key={quote.id}>
                    <Link
                      href={`/dashboard/quotes/${quote.id}`}
                      className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                          {(quote.customers as unknown as { customer_name: string } | null)
                            ?.customer_name ?? "Customer"}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {quote.quote_number} &middot; {formatDate(quote.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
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
