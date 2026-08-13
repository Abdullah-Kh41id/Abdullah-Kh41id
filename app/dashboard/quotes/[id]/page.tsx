import Link from "next/link";
import { notFound } from "next/navigation";
import {
  CalendarClock,
  CheckCircle2,
  Eye,
  FileText,
  Mail,
  MapPin,
  MessageSquareText,
  Phone,
  Send,
  XCircle,
} from "lucide-react";

import { Topbar } from "@/components/dashboard/topbar";
import { QuoteDetailActions } from "@/components/quotes/quote-detail-actions";
import { StatusBadge } from "@/components/quotes/status-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, formatDate } from "@/lib/utils";
import { createClient } from "@/lib/supabase/server";
import type { ActivityType, FollowUpStatus } from "@/types/database";

const ACTIVITY_ICON: Record<ActivityType, React.ComponentType<{ className?: string }>> = {
  quote_created: FileText,
  quote_sent: Send,
  quote_viewed: Eye,
  quote_accepted: CheckCircle2,
  quote_declined: XCircle,
  follow_up_sent: MessageSquareText,
  follow_up_failed: XCircle,
  note: MessageSquareText,
};

const FOLLOW_UP_STATUS_LABEL: Record<FollowUpStatus, string> = {
  pending: "Scheduled",
  sent: "Sent",
  cancelled: "Cancelled",
  failed: "Failed",
};

export default async function QuoteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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

  const { data: quote } = await supabase
    .from("quotes")
    .select("*, customers(customer_name, email, phone, address)")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!quote) notFound();

  const customer = quote.customers as unknown as {
    customer_name: string;
    email: string | null;
    phone: string | null;
    address: string | null;
  };

  const [{ data: activities }, { data: followUps }] = await Promise.all([
    supabase
      .from("activities")
      .select("*")
      .eq("quote_id", id)
      .order("created_at", { ascending: false }),
    supabase
      .from("follow_ups")
      .select("*")
      .eq("quote_id", id)
      .order("send_date", { ascending: true }),
  ]);

  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const publicUrl = `${baseUrl}/q/${quote.public_token}`;

  return (
    <>
      <Topbar
        title={`Quote ${quote.quote_number}`}
        companyName={profile?.company_name ?? "Your business"}
        email={profile?.email ?? user.email ?? ""}
      />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold">{customer?.customer_name}</h2>
              <StatusBadge status={quote.status} />
            </div>
            <p className="text-sm text-muted-foreground">
              {quote.quote_number} &middot; Created {formatDate(quote.created_at)}
            </p>
          </div>
          <Link href="/dashboard/quotes" className="text-sm font-medium text-primary hover:underline">
            &larr; Back to quotes
          </Link>
        </div>

        <Card>
          <CardContent>
            <QuoteDetailActions
              quoteId={quote.id}
              status={quote.status}
              publicUrl={publicUrl}
              followUpsEnabled={quote.follow_ups_enabled}
            />
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Customer</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2.5 text-sm">
              <p className="font-medium">{customer?.customer_name}</p>
              {customer?.email && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Mail className="size-4" /> {customer.email}
                </p>
              )}
              {customer?.phone && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <Phone className="size-4" /> {customer.phone}
                </p>
              )}
              {customer?.address && (
                <p className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4" /> {customer.address}
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Price breakdown</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Labour</span>
                <span>{formatCurrency(Number(quote.labour_cost))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Materials</span>
                <span>{formatCurrency(Number(quote.material_cost))}</span>
              </div>
              <Separator className="my-1" />
              <div className="flex justify-between text-base font-semibold">
                <span>Total</span>
                <span>{formatCurrency(Number(quote.total_cost))}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Job details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            {quote.ai_summary && (
              <p className="rounded-md bg-accent/40 p-3 text-foreground">{quote.ai_summary}</p>
            )}
            <p className="text-muted-foreground">
              <span className="font-medium text-foreground">Original notes: </span>
              {quote.job_description}
            </p>
          </CardContent>
        </Card>

        {quote.status !== "draft" && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CalendarClock className="size-4" />
                Follow-up schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!followUps || followUps.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No follow-ups scheduled for this quote.
                </p>
              ) : (
                <ul className="flex flex-col gap-3">
                  {followUps.map((f) => (
                    <li
                      key={f.id}
                      className="flex items-center justify-between gap-3 rounded-md border border-border p-3 text-sm"
                    >
                      <div>
                        <p className="font-medium">Day {f.day_offset} follow-up</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(f.send_date)}
                        </p>
                      </div>
                      <Badge variant={f.status === "sent" ? "success" : f.status === "failed" ? "destructive" : "secondary"}>
                        {FOLLOW_UP_STATUS_LABEL[f.status]}
                      </Badge>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Activity</CardTitle>
          </CardHeader>
          <CardContent>
            {!activities || activities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity yet.</p>
            ) : (
              <ul className="flex flex-col gap-4">
                {activities.map((activity) => {
                  const Icon = ACTIVITY_ICON[activity.type];
                  return (
                    <li key={activity.id} className="flex items-start gap-3 text-sm">
                      <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground">
                        <Icon className="size-3.5" />
                      </span>
                      <div>
                        <p>{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatDate(activity.created_at)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </CardContent>
        </Card>
      </main>
    </>
  );
}
