import { Topbar } from "@/components/dashboard/topbar";
import { createClient } from "@/lib/supabase/server";
import { QuoteForm } from "@/app/dashboard/quotes/new/quote-form";

export default async function NewQuotePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from("profiles")
    .select("company_name, email")
    .eq("id", user?.id ?? "")
    .single();

  return (
    <>
      <Topbar
        title="New Quote"
        companyName={profile?.company_name ?? "Your business"}
        email={profile?.email ?? user?.email ?? ""}
      />
      <main className="mx-auto w-full max-w-2xl flex-1 p-4 sm:p-6">
        <QuoteForm />
      </main>
    </>
  );
}
