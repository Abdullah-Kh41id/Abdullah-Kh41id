/**
 * Shared env helpers for Supabase clients.
 *
 * A very common production misconfig is swapping NEXT_PUBLIC_SUPABASE_URL
 * with NEXT_PUBLIC_APP_URL (the Vercel/app domain). The Auth client then
 * POSTs to https://<your-app>/auth/v1/... which Next.js answers with the
 * HTML document (`<!DOCTYPE html>...`). The client tries to JSON.parse
 * that and the browser shows:
 *   Unexpected token '<', "<!DOCTYPE "... is not valid JSON
 */
function looksLikeThisApp(url: URL) {
  if (url.hostname.endsWith(".vercel.app")) return true;
  const port = url.port || (url.protocol === "https:" ? "443" : "80");
  const isLoopback =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1";
  // Local Supabase is typically :54321 — don't treat that as the Next app.
  return isLoopback && ["", "80", "443", "3000", "3001"].includes(port);
}

export function getSupabasePublicConfig(): { url: string; anonKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.trim();

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY"
    );
  }

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_URL is not a valid URL: "${url}". It must be your Supabase project URL, e.g. https://<project-ref>.supabase.co`
    );
  }

  if (appUrl) {
    try {
      const app = new URL(appUrl);
      if (parsed.host === app.host) {
        throw new Error(
          "NEXT_PUBLIC_SUPABASE_URL is set to the same host as NEXT_PUBLIC_APP_URL. It must be your Supabase project URL (https://<project-ref>.supabase.co), not your Vercel/app domain."
        );
      }
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes("NEXT_PUBLIC_SUPABASE_URL is set to the same host")
      ) {
        throw error;
      }
    }
  }

  if (looksLikeThisApp(parsed) || parsed.pathname.includes("/auth/v1")) {
    throw new Error(
      `NEXT_PUBLIC_SUPABASE_URL ("${url}") looks like this app's URL, not a Supabase project URL. Use https://<project-ref>.supabase.co`
    );
  }

  return { url, anonKey };
}

export function describeAuthNetworkError(error: unknown): string {
  let message = "";
  if (error instanceof Error) {
    message = error.message;
  } else if (error && typeof error === "object" && "message" in error) {
    message = String((error as { message: unknown }).message);
  } else {
    message = String(error);
  }
  if (
    message.includes("Unexpected token") ||
    message.includes("is not valid JSON") ||
    message.includes("<!DOCTYPE")
  ) {
    return "Sign-in failed because NEXT_PUBLIC_SUPABASE_URL is not pointing at your Supabase project. It must be https://<project-ref>.supabase.co — not your Vercel/app URL (NEXT_PUBLIC_APP_URL). The Auth API returned a web page instead of JSON.";
  }
  return message;
}
